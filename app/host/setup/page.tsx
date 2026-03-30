"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shell } from "@/components/shell";
import { TOPIC_OPTIONS } from "@/lib/constants";
import { fetchJson } from "@/lib/api";
import type { SessionSnapshot, TopicFilter } from "@/types/game";

export default function HostSetupPage() {
  const router = useRouter();
  const [grade, setGrade] = useState("3");
  const [topic, setTopic] = useState<TopicFilter | "mixed">("mixed");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const session = await fetchJson<SessionSnapshot>("/api/sessions", {
        method: "POST",
        body: JSON.stringify({
          grade: Number(grade),
          topic
        })
      });

      router.push(`/lobby/${session.pin}?host=1`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to create game.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Shell title="Host Setup" subtitle="Pick a grade and topic, then launch a live room for your class.">
      <form onSubmit={handleSubmit} className="mx-auto w-full max-w-2xl rounded-[2rem] bg-white p-8 shadow-bubble">
        <div className="grid gap-6 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-bold uppercase tracking-[0.2em] text-navyInk/60">Grade</span>
            <select
              value={grade}
              onChange={(event) => setGrade(event.target.value)}
              className="w-full rounded-2xl border-2 border-skyPop/20 bg-cream px-4 py-4 text-lg font-semibold text-navyInk outline-none focus:border-skyPop"
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <option key={value} value={value}>
                  Grade {value}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-bold uppercase tracking-[0.2em] text-navyInk/60">Topic</span>
            <select
              value={topic}
              onChange={(event) => setTopic(event.target.value as TopicFilter | "mixed")}
              className="w-full rounded-2xl border-2 border-mango/30 bg-cream px-4 py-4 text-lg font-semibold text-navyInk outline-none focus:border-mango"
            >
              {TOPIC_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-8 rounded-[1.5rem] bg-[#eef9ff] p-5 text-navyInk">
          <p className="font-semibold">MVP defaults</p>
          <p className="mt-2 text-navyInk/70">10 questions, 60 seconds each, live leaderboard after every round.</p>
        </div>

        {error ? <p className="mt-6 rounded-2xl bg-berry/15 px-4 py-3 font-semibold text-berry">{error}</p> : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-8 w-full rounded-[1.75rem] bg-gradient-to-r from-skyPop to-minty px-6 py-5 text-2xl font-bold text-white shadow-bubble transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? "Creating..." : "Create Game"}
        </button>
      </form>
    </Shell>
  );
}
