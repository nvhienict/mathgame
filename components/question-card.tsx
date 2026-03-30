import type { PublicQuestion } from "@/types/game";

export function QuestionCard({
  question,
  children
}: {
  question: PublicQuestion;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[2rem] bg-white p-6 shadow-bubble sm:p-8">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-skyPop/15 px-4 py-2 text-sm font-bold text-navyInk">
          Question {question.questionNumber} / {question.totalQuestions}
        </span>
        <span className="rounded-full bg-mango/20 px-4 py-2 text-sm font-bold capitalize text-navyInk">
          {question.topic.replace("-", " ")}
        </span>
      </div>
      <h2 className="mb-6 font-[family-name:var(--font-heading)] text-3xl leading-tight text-navyInk sm:text-4xl">
        {question.questionText}
      </h2>
      {children}
    </section>
  );
}
