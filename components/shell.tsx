import type { ReactNode } from "react";

export function Shell({
  title,
  subtitle,
  children
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <p className="mb-3 inline-flex rounded-full bg-white/80 px-4 py-2 text-sm font-bold text-skyPop shadow-bubble">
          Classroom Math Fun
        </p>
        <h1 className="font-[family-name:var(--font-heading)] text-4xl font-semibold text-navyInk sm:text-5xl">
          {title}
        </h1>
        {subtitle ? <p className="mx-auto mt-3 max-w-2xl text-lg text-navyInk/75">{subtitle}</p> : null}
      </div>
      {children}
    </main>
  );
}
