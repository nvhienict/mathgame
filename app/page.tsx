import Link from "next/link";
import { Shell } from "@/components/shell";

export default function HomePage() {
  return (
    <Shell
      title="Math Quiz Party"
      subtitle="Host a bright, fast classroom game where kids race to solve math questions together in real time."
    >
      <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[2rem] bg-white p-8 shadow-bubble">
          <p className="mb-4 text-lg text-navyInk/70">
            Built for Grades 1-5 with age-appropriate question sets, a live lobby, QR join flow, and speed-based scoring.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              href="/host/setup"
              className="rounded-[1.75rem] bg-gradient-to-r from-skyPop to-minty px-6 py-5 text-center text-2xl font-bold text-white shadow-bubble transition hover:-translate-y-0.5"
            >
              Host Game
            </Link>
            <Link
              href="/join"
              className="rounded-[1.75rem] bg-gradient-to-r from-mango to-berry px-6 py-5 text-center text-2xl font-bold text-white shadow-bubble transition hover:-translate-y-0.5"
            >
              Join Game
            </Link>
          </div>
        </div>

        <div className="grid gap-4">
          {[
            "Teacher creates a room and shares the PIN or QR code.",
            "Kids join on phones or tablets with a nickname.",
            "Everyone gets the same 10-question math challenge live.",
            "Correct and faster answers earn more points."
          ].map((item, index) => (
            <div
              key={item}
              className={`rounded-[1.75rem] p-5 shadow-bubble ${
                index % 2 === 0 ? "bg-white" : "bg-[#eef9ff]"
              }`}
            >
              <p className="font-semibold text-navyInk">{item}</p>
            </div>
          ))}
        </div>
      </section>
    </Shell>
  );
}
