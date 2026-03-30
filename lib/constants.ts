export const QUESTION_COUNT = 10;
export const QUESTION_DURATION_MS = 60_000;
export const LEADERBOARD_DELAY_MS = 4_000;

export const TOPIC_OPTIONS = [
  { label: "Mixed", value: "mixed" },
  { label: "Addition", value: "addition" },
  { label: "Subtraction", value: "subtraction" },
  { label: "Multiplication", value: "multiplication" },
  { label: "Division", value: "division" },
  { label: "Fractions", value: "fractions" }
] as const;
