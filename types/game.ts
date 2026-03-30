export type GradeLevel = 1 | 2 | 3 | 4 | 5;

export type Topic =
  | "addition"
  | "subtraction"
  | "multiplication"
  | "division"
  | "fractions"
  | "mixed"
  | "counting"
  | "shapes"
  | "patterns"
  | "decimals"
  | "percentages"
  | "word-problems";

export type TopicFilter =
  | "addition"
  | "subtraction"
  | "multiplication"
  | "division"
  | "fractions"
  | "mixed";

export type GamePhase = "lobby" | "question" | "leaderboard" | "finished";

export interface Question {
  id: string;
  grade: GradeLevel;
  topic: Topic;
  questionText: string;
  answerOptions: string[];
  correctAnswerIndex: number;
}

export interface Player {
  id: string;
  nickname: string;
  color: string;
  score: number;
  joinedAt: number;
  lastAnswerIndex?: number;
  lastCorrect?: boolean;
  lastPoints?: number;
}

export interface PlayerAnswer {
  questionId: string;
  playerId: string;
  answerIndex: number;
  answeredAt: number;
  isCorrect: boolean;
  pointsEarned: number;
}

export interface LeaderboardEntry {
  playerId: string;
  nickname: string;
  color: string;
  score: number;
  rank: number;
}

export interface GameSession {
  pin: string;
  hostId: string;
  settings: {
    grade: GradeLevel;
    topic: TopicFilter | "mixed";
    questionCount: number;
    questionDurationMs: number;
  };
  phase: GamePhase;
  players: Player[];
  questions: Question[];
  currentQuestionIndex: number;
  answersByQuestion: Record<string, PlayerAnswer[]>;
  leaderboard: LeaderboardEntry[];
  createdAt: number;
  questionStartedAt?: number;
  questionEndsAt?: number;
  phaseEndsAt?: number;
}

export interface PublicQuestion {
  id: string;
  grade: GradeLevel;
  topic: Topic;
  questionText: string;
  answerOptions: string[];
  questionNumber: number;
  totalQuestions: number;
  revealedAnswerIndex?: number;
}

export interface SessionSnapshot {
  pin: string;
  hostId: string;
  phase: GamePhase;
  settings: GameSession["settings"];
  players: Player[];
  leaderboard: LeaderboardEntry[];
  currentQuestion: PublicQuestion | null;
  playersAnsweredCount: number;
  createdAt: number;
  questionStartedAt?: number;
  questionEndsAt?: number;
  phaseEndsAt?: number;
  winners: LeaderboardEntry[];
}

export interface CreateSessionInput {
  grade: GradeLevel;
  topic: TopicFilter | "mixed";
}

export interface JoinSessionInput {
  nickname: string;
}
