import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const grades = [1, 2, 3, 4, 5];
const topics = ["addition", "subtraction", "multiplication", "division", "fractions"];
const questions = [];

function shuffleWithSeed(items, seed) {
  const copy = [...items];
  let state = seed * 9301 + 49297;

  for (let index = copy.length - 1; index > 0; index -= 1) {
    state = (state * 233280 + 1) % 233280;
    const swapIndex = state % (index + 1);
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
}

function makeOptions(answer, distractors, seed) {
  const unique = Array.from(new Set([answer, ...distractors])).slice(0, 4);
  while (unique.length < 4) {
    unique.push(unique[unique.length - 1] + 1);
  }

  const options = shuffleWithSeed(unique, seed);
  return {
    answerOptions: options.map(String),
    correctAnswerIndex: options.indexOf(answer)
  };
}

function makeFractionOptions(answer, distractors, denominator, seed) {
  const unique = Array.from(new Set([answer, ...distractors]));
  let numerator = 1;

  while (unique.length < 4) {
    const candidate = `${numerator}/${denominator}`;
    if (!unique.includes(candidate)) {
      unique.push(candidate);
    }
    numerator += 1;
  }

  return shuffleWithSeed(unique.slice(0, 4), seed);
}

function pushQuestion(question) {
  questions.push(question);
}

function addAdditionQuestions(grade) {
  const maxA = grade <= 2 ? 25 : grade === 3 ? 60 : grade === 4 ? 150 : 500;

  for (let index = 0; index < 40; index += 1) {
    const left = ((index * 3 + grade * 5) % maxA) + grade;
    const right = ((index * 5 + grade * 7) % maxA) + 1;
    const answer = left + right;
    const { answerOptions, correctAnswerIndex } = makeOptions(
      answer,
      [answer - 1, answer + 2, answer + grade + 3],
      grade * 100 + index
    );

    pushQuestion({
      id: `g${grade}-addition-${index + 1}`,
      grade,
      topic: "addition",
      questionText:
        grade <= 2
          ? `What is ${left} + ${right}?`
          : `Add the numbers: ${left} + ${right}`,
      answerOptions,
      correctAnswerIndex
    });
  }
}

function addSubtractionQuestions(grade) {
  const maxBase = grade <= 2 ? 30 : grade === 3 ? 70 : grade === 4 ? 160 : 600;

  for (let index = 0; index < 40; index += 1) {
    const subtrahend = ((index * 4 + grade * 3) % Math.max(10, Math.floor(maxBase / 2))) + 1;
    const answer = ((index * 6 + grade * 9) % Math.max(12, Math.floor(maxBase / 2))) + grade + 2;
    const minuend = answer + subtrahend;
    const { answerOptions, correctAnswerIndex } = makeOptions(
      answer,
      [answer - 2, answer + 1, answer + grade + 4],
      grade * 200 + index
    );

    pushQuestion({
      id: `g${grade}-subtraction-${index + 1}`,
      grade,
      topic: "subtraction",
      questionText:
        grade <= 2
          ? `What is ${minuend} - ${subtrahend}?`
          : `Solve: ${minuend} - ${subtrahend}`,
      answerOptions,
      correctAnswerIndex
    });
  }
}

function addMultiplicationQuestions(grade) {
  const factorMax = grade <= 2 ? 5 : grade === 3 ? 10 : grade === 4 ? 12 : 15;

  for (let index = 0; index < 40; index += 1) {
    const left = ((index + grade) % factorMax) + 1;
    const right = ((index * 2 + grade * 3) % factorMax) + 1;
    const answer = left * right;
    const { answerOptions, correctAnswerIndex } = makeOptions(
      answer,
      [answer + 1, Math.max(0, answer - left), answer + right],
      grade * 300 + index
    );

    pushQuestion({
      id: `g${grade}-multiplication-${index + 1}`,
      grade,
      topic: "multiplication",
      questionText:
        grade <= 2
          ? `${left} groups of ${right} equals ?`
          : `What is ${left} x ${right}?`,
      answerOptions,
      correctAnswerIndex
    });
  }
}

function addDivisionQuestions(grade) {
  const divisorMax = grade <= 2 ? 5 : grade === 3 ? 10 : grade === 4 ? 12 : 15;

  for (let index = 0; index < 40; index += 1) {
    const divisor = ((index + grade * 2) % divisorMax) + 1;
    const answer = ((index * 3 + grade * 4) % divisorMax) + 1;
    const dividend = divisor * answer;
    const { answerOptions, correctAnswerIndex } = makeOptions(
      answer,
      [Math.max(1, answer - 1), answer + 2, answer + divisor],
      grade * 400 + index
    );

    pushQuestion({
      id: `g${grade}-division-${index + 1}`,
      grade,
      topic: "division",
      questionText:
        grade <= 2
          ? `${dividend} candies shared into ${divisor} equal groups. How many in each group?`
          : `What is ${dividend} / ${divisor}?`,
      answerOptions,
      correctAnswerIndex
    });
  }
}

function addFractionQuestions(grade) {
  for (let index = 0; index < 40; index += 1) {
    const denominator = grade <= 2 ? ((index % 3) + 2) : grade === 3 ? ((index % 4) + 2) : ((index % 6) + 2);
    const numerator = ((index + grade) % (denominator - 1)) + 1;
    const shapeTotal = denominator * (((index + grade) % 4) + 2);
    const shaded = (shapeTotal / denominator) * numerator;
    const answer = `${numerator}/${denominator}`;
    const distractors = [
      `${Math.min(denominator - 1, numerator + 1)}/${denominator}`,
      `1/${denominator}`,
      `${numerator}/${denominator + 1}`
    ];
    const options = makeFractionOptions(answer, distractors, denominator, grade * 500 + index);

    pushQuestion({
      id: `g${grade}-fractions-${index + 1}`,
      grade,
      topic: "fractions",
      questionText:
        grade <= 2
          ? `${shaded} out of ${shapeTotal} pieces are shaded. Which fraction matches?`
          : `Which fraction is equal to ${shaded} shaded parts out of ${shapeTotal} equal parts?`,
      answerOptions: options,
      correctAnswerIndex: options.indexOf(answer)
    });
  }
}

for (const grade of grades) {
  addAdditionQuestions(grade);
  addSubtractionQuestions(grade);
  addMultiplicationQuestions(grade);
  addDivisionQuestions(grade);
  addFractionQuestions(grade);
}

writeFileSync(resolve("data/questions.json"), `${JSON.stringify(questions, null, 2)}\n`);
console.log(`Generated ${questions.length} questions.`);
