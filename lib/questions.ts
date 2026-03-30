import questionBank from "@/data/questions.json";
import type { Question, TopicFilter, GradeLevel } from "@/types/game";
import { QUESTION_COUNT } from "@/lib/constants";

const questions = questionBank as Question[];

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

export function getQuestionPool(grade: GradeLevel, topic: TopicFilter | "mixed"): Question[] {
  return questions.filter((question) => {
    if (question.grade !== grade) {
      return false;
    }

    if (topic === "mixed") {
      return true;
    }

    return question.topic === topic || question.topic === "mixed";
  });
}

export function selectQuestions(grade: GradeLevel, topic: TopicFilter | "mixed"): Question[] {
  const pool = getQuestionPool(grade, topic);
  return shuffle(pool).slice(0, QUESTION_COUNT);
}
