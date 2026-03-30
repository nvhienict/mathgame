import { LEADERBOARD_DELAY_MS, QUESTION_DURATION_MS, QUESTION_COUNT } from "@/lib/constants";
import { getAvatarColor } from "@/lib/player-colors";
import { selectQuestions } from "@/lib/questions";
import { emitSessionUpdate } from "@/server/realtime";
import type {
  CreateSessionInput,
  GameSession,
  LeaderboardEntry,
  Player,
  PlayerAnswer,
  SessionSnapshot
} from "@/types/game";

const sessions = new Map<string, GameSession>();
const timers = new Map<string, NodeJS.Timeout>();

function randomId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function generatePin(): string {
  let pin = "";
  do {
    pin = `${Math.floor(100000 + Math.random() * 900000)}`;
  } while (sessions.has(pin));
  return pin;
}

function clearSessionTimer(pin: string) {
  const activeTimer = timers.get(pin);
  if (activeTimer) {
    clearTimeout(activeTimer);
    timers.delete(pin);
  }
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
    winners: session.phase === "finished" ? session.leaderboard.slice(0, 3) : []
  };
}

function publishSession(session: GameSession) {
  session.leaderboard = buildLeaderboard(session.players);
  emitSessionUpdate(buildSnapshot(session));
}

function getSessionOrThrow(pin: string): GameSession {
  const session = sessions.get(pin);
  if (!session) {
    throw new Error("Invalid game PIN.");
  }
  return session;
}

function scoreAnswer(answeredAt: number, questionEndsAt: number): number {
  const timeLeft = Math.max(0, questionEndsAt - answeredAt);
  const bonus = Math.round((timeLeft / QUESTION_DURATION_MS) * 50);
  return 100 + bonus;
}

function startQuestion(pin: string) {
  const session = getSessionOrThrow(pin);
  const currentQuestion = getCurrentQuestion(session);

  if (!currentQuestion) {
    session.phase = "finished";
    session.questionStartedAt = undefined;
    session.questionEndsAt = undefined;
    publishSession(session);
    return;
  }

  session.phase = "question";
  session.questionStartedAt = Date.now();
  session.questionEndsAt = session.questionStartedAt + session.settings.questionDurationMs;

  session.players = session.players.map((player) => ({
    ...player,
    lastAnswerIndex: undefined,
    lastCorrect: undefined,
    lastPoints: undefined
  }));

  publishSession(session);

  clearSessionTimer(pin);
  timers.set(
    pin,
    setTimeout(() => {
      finishQuestion(pin);
    }, session.settings.questionDurationMs)
  );
}

function finishQuestion(pin: string) {
  const session = getSessionOrThrow(pin);
  if (session.phase !== "question") {
    return;
  }

  clearSessionTimer(pin);

  const currentQuestion = getCurrentQuestion(session);
  if (!currentQuestion || !session.questionEndsAt) {
    session.phase = "finished";
    publishSession(session);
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
  publishSession(session);

  if (session.currentQuestionIndex === session.questions.length - 1) {
    timers.set(
      pin,
      setTimeout(() => {
        session.phase = "finished";
        session.questionStartedAt = undefined;
        session.questionEndsAt = undefined;
        publishSession(session);
      }, LEADERBOARD_DELAY_MS)
    );
    return;
  }

  timers.set(
    pin,
    setTimeout(() => {
      session.currentQuestionIndex += 1;
      startQuestion(pin);
    }, LEADERBOARD_DELAY_MS)
  );
}

export function createSession(input: CreateSessionInput): SessionSnapshot {
  const questions = selectQuestions(input.grade, input.topic);
  if (questions.length < QUESTION_COUNT) {
    throw new Error("No questions available for that grade and topic yet. Try Mixed.");
  }

  const pin = generatePin();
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

  sessions.set(pin, session);
  return buildSnapshot(session);
}

export function getSessionSnapshot(pin: string): SessionSnapshot {
  return buildSnapshot(getSessionOrThrow(pin));
}

export function joinSession(pin: string, nickname: string) {
  const session = getSessionOrThrow(pin);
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
  publishSession(session);

  return {
    player,
    snapshot: buildSnapshot(session)
  };
}

export function startGame(pin: string): SessionSnapshot {
  const session = getSessionOrThrow(pin);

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

  startQuestion(pin);
  return buildSnapshot(session);
}

export function submitAnswer(pin: string, playerId: string, answerIndex: number): SessionSnapshot {
  const session = getSessionOrThrow(pin);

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

  const answers = session.answersByQuestion[currentQuestion.id] ?? [];
  const alreadyAnswered = answers.some((answer) => answer.playerId === playerId);
  if (alreadyAnswered) {
    throw new Error("You already answered this question.");
  }

  const answeredAt = Date.now();
  const isCorrect = answerIndex === currentQuestion.correctAnswerIndex;
  const pointsEarned = isCorrect ? scoreAnswer(answeredAt, session.questionEndsAt) : 0;

  const answer: PlayerAnswer = {
    questionId: currentQuestion.id,
    playerId,
    answerIndex,
    answeredAt,
    isCorrect,
    pointsEarned
  };

  session.answersByQuestion[currentQuestion.id] = [...answers, answer];

  publishSession(session);

  const everyoneAnswered = session.answersByQuestion[currentQuestion.id].length >= session.players.length;
  if (everyoneAnswered) {
    finishQuestion(pin);
  }

  return buildSnapshot(session);
}

export function playAgain(pin: string): SessionSnapshot {
  const session = getSessionOrThrow(pin);
  session.phase = "lobby";
  session.questions = selectQuestions(session.settings.grade, session.settings.topic);
  session.currentQuestionIndex = 0;
  session.answersByQuestion = {};
  session.questionStartedAt = undefined;
  session.questionEndsAt = undefined;
  session.players = session.players.map((player) => ({
    ...player,
    score: 0,
    lastAnswerIndex: undefined,
    lastCorrect: undefined,
    lastPoints: undefined
  }));
  clearSessionTimer(pin);
  publishSession(session);
  return buildSnapshot(session);
}
