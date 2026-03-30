import { LEADERBOARD_DELAY_MS, QUESTION_DURATION_MS, QUESTION_COUNT } from "@/lib/constants";
import { query, withDbClient } from "@/lib/db";
import { getAvatarColor } from "@/lib/player-colors";
import { selectQuestions } from "@/lib/questions";
import type {
  CreateSessionInput,
  GameSession,
  LeaderboardEntry,
  Player,
  PlayerAnswer,
  SessionSnapshot
} from "@/types/game";

function randomId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function getCurrentQuestion(session: GameSession) {
  return session.questions[session.currentQuestionIndex] ?? null;
}

function buildLeaderboard(players: Player[]): LeaderboardEntry[] {
  const sorted = [...players].sort((left, right) => right.score - left.score || left.joinedAt - right.joinedAt);
  return sorted.map((player, index) => ({
    playerId: player.id,
    nickname: player.nickname,
    color: player.color,
    score: player.score,
    rank: index + 1
  }));
}

function buildSnapshot(session: GameSession): SessionSnapshot {
  const currentQuestion = getCurrentQuestion(session);
  const currentAnswers = currentQuestion ? session.answersByQuestion[currentQuestion.id] ?? [] : [];

  return {
    pin: session.pin,
    hostId: session.hostId,
    phase: session.phase,
    settings: session.settings,
    players: session.players,
    leaderboard: session.leaderboard,
    currentQuestion: currentQuestion
      ? {
          id: currentQuestion.id,
          grade: currentQuestion.grade,
          topic: currentQuestion.topic,
          questionText: currentQuestion.questionText,
          answerOptions: currentQuestion.answerOptions,
          questionNumber: session.currentQuestionIndex + 1,
          totalQuestions: session.questions.length,
          revealedAnswerIndex: session.phase === "question" ? undefined : currentQuestion.correctAnswerIndex
        }
      : null,
    playersAnsweredCount: currentAnswers.length,
    createdAt: session.createdAt,
    questionStartedAt: session.questionStartedAt,
    questionEndsAt: session.questionEndsAt,
    phaseEndsAt: session.phaseEndsAt,
    winners: session.phase === "finished" ? session.leaderboard.slice(0, 3) : []
  };
}

function normalizeSession(session: GameSession): GameSession {
  return {
    ...session,
    leaderboard: buildLeaderboard(session.players)
  };
}

function scoreAnswer(answeredAt: number, questionEndsAt: number, questionDurationMs: number): number {
  const timeLeft = Math.max(0, questionEndsAt - answeredAt);
  const bonus = Math.round((timeLeft / questionDurationMs) * 50);
  return 100 + bonus;
}

function beginQuestion(session: GameSession, startedAt: number) {
  const currentQuestion = getCurrentQuestion(session);

  if (!currentQuestion) {
    session.phase = "finished";
    session.phaseEndsAt = undefined;
    session.questionStartedAt = undefined;
    session.questionEndsAt = undefined;
    session.leaderboard = buildLeaderboard(session.players);
    return;
  }

  session.phase = "question";
  session.questionStartedAt = startedAt;
  session.questionEndsAt = startedAt + session.settings.questionDurationMs;
  session.phaseEndsAt = session.questionEndsAt;
  session.players = session.players.map((player) => ({
    ...player,
    lastAnswerIndex: undefined,
    lastCorrect: undefined,
    lastPoints: undefined
  }));
  session.leaderboard = buildLeaderboard(session.players);
}

function finalizeQuestion(session: GameSession, finalizedAt: number) {
  if (session.phase !== "question") {
    return;
  }

  const currentQuestion = getCurrentQuestion(session);
  if (!currentQuestion) {
    session.phase = "finished";
    session.phaseEndsAt = undefined;
    session.questionStartedAt = undefined;
    session.questionEndsAt = undefined;
    session.leaderboard = buildLeaderboard(session.players);
    return;
  }

  const currentAnswers = session.answersByQuestion[currentQuestion.id] ?? [];
  const answerMap = new Map(currentAnswers.map((answer) => [answer.playerId, answer]));

  session.players = session.players.map((player) => {
    const answer = answerMap.get(player.id);
    if (!answer) {
      return {
        ...player,
        lastAnswerIndex: undefined,
        lastCorrect: false,
        lastPoints: 0
      };
    }

    return {
      ...player,
      score: player.score + answer.pointsEarned,
      lastAnswerIndex: answer.answerIndex,
      lastCorrect: answer.isCorrect,
      lastPoints: answer.pointsEarned
    };
  });

  session.phase = "leaderboard";
  session.phaseEndsAt = finalizedAt + LEADERBOARD_DELAY_MS;
  session.leaderboard = buildLeaderboard(session.players);
}

function advanceSession(session: GameSession, now: number): GameSession {
  let changed = true;

  while (changed) {
    changed = false;

    if (session.phase === "question" && session.questionEndsAt && now >= session.questionEndsAt) {
      finalizeQuestion(session, session.questionEndsAt);
      changed = true;
      continue;
    }

    if (session.phase === "leaderboard" && session.phaseEndsAt && now >= session.phaseEndsAt) {
      if (session.currentQuestionIndex >= session.questions.length - 1) {
        session.phase = "finished";
        session.phaseEndsAt = undefined;
        session.questionStartedAt = undefined;
        session.questionEndsAt = undefined;
        session.leaderboard = buildLeaderboard(session.players);
      } else {
        session.currentQuestionIndex += 1;
        beginQuestion(session, session.phaseEndsAt);
      }
      changed = true;
    }
  }

  return normalizeSession(session);
}

async function getSessionOrThrow(pin: string): Promise<GameSession> {
  const result = await query<{ state: GameSession }>("select state from game_sessions where pin = $1", [pin]);
  const row = result.rows[0];

  if (!row) {
    throw new Error("Invalid game PIN.");
  }

  return normalizeSession(row.state);
}

async function saveSession(session: GameSession) {
  const normalized = normalizeSession(session);
  await query("update game_sessions set state = $2::jsonb, updated_at = now() where pin = $1", [
    normalized.pin,
    JSON.stringify(normalized)
  ]);
  return normalized;
}

async function createUniquePin(): Promise<string> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const pin = `${Math.floor(100000 + Math.random() * 900000)}`;
    const existing = await query("select 1 from game_sessions where pin = $1", [pin]);
    if (existing.rowCount === 0) {
      return pin;
    }
  }

  throw new Error("Unable to generate a unique game PIN. Please try again.");
}

export async function createSession(input: CreateSessionInput): Promise<SessionSnapshot> {
  const questions = selectQuestions(input.grade, input.topic);
  if (questions.length < QUESTION_COUNT) {
    throw new Error("No questions available for that grade and topic yet. Try Mixed.");
  }

  const pin = await createUniquePin();
  const session: GameSession = {
    pin,
    hostId: randomId("host"),
    settings: {
      grade: input.grade,
      topic: input.topic,
      questionCount: QUESTION_COUNT,
      questionDurationMs: QUESTION_DURATION_MS
    },
    phase: "lobby",
    players: [],
    questions,
    currentQuestionIndex: 0,
    answersByQuestion: {},
    leaderboard: [],
    createdAt: Date.now()
  };

  const normalized = normalizeSession(session);
  await query("insert into game_sessions (pin, state) values ($1, $2::jsonb)", [
    pin,
    JSON.stringify(normalized)
  ]);

  return buildSnapshot(normalized);
}

export async function getSessionSnapshot(pin: string): Promise<SessionSnapshot> {
  const session = await getSessionOrThrow(pin);
  const advanced = advanceSession(session, Date.now());
  await saveSession(advanced);
  return buildSnapshot(advanced);
}

export async function joinSession(pin: string, nickname: string) {
  return withDbClient(async (client) => {
    await client.query("begin");

    try {
      const result = await client.query<{ state: GameSession }>(
        "select state from game_sessions where pin = $1 for update",
        [pin]
      );
      const row = result.rows[0];

      if (!row) {
        throw new Error("Invalid game PIN.");
      }

      const session = advanceSession(normalizeSession(row.state), Date.now());
      const cleanedName = nickname.trim().slice(0, 16);

      if (!cleanedName) {
        throw new Error("Please enter a nickname.");
      }

      if (session.phase !== "lobby") {
        throw new Error("This game has already started.");
      }

      const duplicate = session.players.some(
        (player) => player.nickname.toLowerCase() === cleanedName.toLowerCase()
      );
      if (duplicate) {
        throw new Error("That nickname is already taken in this room.");
      }

      const player: Player = {
        id: randomId("player"),
        nickname: cleanedName,
        color: getAvatarColor(cleanedName),
        score: 0,
        joinedAt: Date.now()
      };

      session.players.push(player);
      const normalized = normalizeSession(session);

      await client.query("update game_sessions set state = $2::jsonb, updated_at = now() where pin = $1", [
        pin,
        JSON.stringify(normalized)
      ]);

      await client.query("commit");

      return {
        player,
        snapshot: buildSnapshot(normalized)
      };
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  });
}

export async function startGame(pin: string): Promise<SessionSnapshot> {
  return withDbClient(async (client) => {
    await client.query("begin");

    try {
      const result = await client.query<{ state: GameSession }>(
        "select state from game_sessions where pin = $1 for update",
        [pin]
      );
      const row = result.rows[0];

      if (!row) {
        throw new Error("Invalid game PIN.");
      }

      const session = advanceSession(normalizeSession(row.state), Date.now());

      if (session.players.length < 1) {
        throw new Error("At least one player needs to join before starting.");
      }

      if (session.phase !== "lobby") {
        throw new Error("This game has already started.");
      }

      session.currentQuestionIndex = 0;
      session.answersByQuestion = {};
      session.players = session.players.map((player) => ({
        ...player,
        score: 0,
        lastAnswerIndex: undefined,
        lastCorrect: undefined,
        lastPoints: undefined
      }));

      beginQuestion(session, Date.now());
      const normalized = normalizeSession(session);

      await client.query("update game_sessions set state = $2::jsonb, updated_at = now() where pin = $1", [
        pin,
        JSON.stringify(normalized)
      ]);

      await client.query("commit");
      return buildSnapshot(normalized);
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  });
}

export async function submitAnswer(
  pin: string,
  playerId: string,
  answerIndex: number
): Promise<SessionSnapshot> {
  return withDbClient(async (client) => {
    await client.query("begin");

    try {
      const result = await client.query<{ state: GameSession }>(
        "select state from game_sessions where pin = $1 for update",
        [pin]
      );
      const row = result.rows[0];

      if (!row) {
        throw new Error("Invalid game PIN.");
      }

      const now = Date.now();
      const session = advanceSession(normalizeSession(row.state), now);

      if (session.phase !== "question") {
        throw new Error("This question is not accepting answers right now.");
      }

      const player = session.players.find((entry) => entry.id === playerId);
      if (!player) {
        throw new Error("Player not found.");
      }

      const currentQuestion = getCurrentQuestion(session);
      if (!currentQuestion || !session.questionEndsAt) {
        throw new Error("Question not found.");
      }

      if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex > 3) {
        throw new Error("Please choose a valid answer.");
      }

      const answers = session.answersByQuestion[currentQuestion.id] ?? [];
      const alreadyAnswered = answers.some((answer) => answer.playerId === playerId);
      if (alreadyAnswered) {
        throw new Error("You already answered this question.");
      }

      const isCorrect = answerIndex === currentQuestion.correctAnswerIndex;
      const pointsEarned = isCorrect
        ? scoreAnswer(now, session.questionEndsAt, session.settings.questionDurationMs)
        : 0;

      const answer: PlayerAnswer = {
        questionId: currentQuestion.id,
        playerId,
        answerIndex,
        answeredAt: now,
        isCorrect,
        pointsEarned
      };

      session.answersByQuestion[currentQuestion.id] = [...answers, answer];

      const everyoneAnswered = session.answersByQuestion[currentQuestion.id].length >= session.players.length;
      if (everyoneAnswered) {
        finalizeQuestion(session, now);
      }

      const advanced = advanceSession(session, now);

      await client.query("update game_sessions set state = $2::jsonb, updated_at = now() where pin = $1", [
        pin,
        JSON.stringify(advanced)
      ]);

      await client.query("commit");
      return buildSnapshot(advanced);
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  });
}

export async function playAgain(pin: string): Promise<SessionSnapshot> {
  return withDbClient(async (client) => {
    await client.query("begin");

    try {
      const result = await client.query<{ state: GameSession }>(
        "select state from game_sessions where pin = $1 for update",
        [pin]
      );
      const row = result.rows[0];

      if (!row) {
        throw new Error("Invalid game PIN.");
      }

      const session = normalizeSession(row.state);
      const questions = selectQuestions(session.settings.grade, session.settings.topic);

      if (questions.length < QUESTION_COUNT) {
        throw new Error("No questions available for that grade and topic yet. Try Mixed.");
      }

      session.phase = "lobby";
      session.questions = questions;
      session.currentQuestionIndex = 0;
      session.answersByQuestion = {};
      session.questionStartedAt = undefined;
      session.questionEndsAt = undefined;
      session.phaseEndsAt = undefined;
      session.players = session.players.map((player) => ({
        ...player,
        score: 0,
        lastAnswerIndex: undefined,
        lastCorrect: undefined,
        lastPoints: undefined
      }));

      const normalized = normalizeSession(session);
      await client.query("update game_sessions set state = $2::jsonb, updated_at = now() where pin = $1", [
        pin,
        JSON.stringify(normalized)
      ]);

      await client.query("commit");
      return buildSnapshot(normalized);
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  });
}
