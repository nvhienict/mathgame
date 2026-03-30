"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AnswerButtons } from "@/components/answer-buttons";
import { CountdownTimer } from "@/components/countdown-timer";
import { LeaderboardTable } from "@/components/leaderboard-table";
import { PlayerList } from "@/components/player-list";
import { QuestionCard } from "@/components/question-card";
import { Shell } from "@/components/shell";
import { StatusCard } from "@/components/status-card";
import { fetchJson } from "@/lib/api";
import { useGameSession } from "@/lib/use-game-session";
import type { SessionSnapshot } from "@/types/game";

export default function GamePage() {
  return (
    <Suspense fallback={<Shell title="Game On" subtitle="Loading live game state..."><div className="rounded-[2rem] bg-white p-8 text-center shadow-bubble">Loading game...</div></Shell>}>
      <GamePageContent />
    </Suspense>
  );
}

function GamePageContent() {
  const params = useParams<{ pin: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pin = params.pin;
  const playerId = searchParams.get("playerId") ?? undefined;
  const isHost = searchParams.get("host") === "1";
  const { session, error, loading } = useGameSession({ pin, playerId });
  const [selectedIndex, setSelectedIndex] = useState<number | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");

  const me = useMemo(
    () => session?.players.find((player) => player.id === playerId),
    [playerId, session?.players]
  );

  useEffect(() => {
    setSelectedIndex(undefined);
    setActionError("");
  }, [session?.currentQuestion?.id]);

  useEffect(() => {
    if (session?.phase === "lobby") {
      router.push(`/lobby/${pin}${isHost ? "?host=1" : `?playerId=${playerId ?? ""}`}`);
    }

    if (session?.phase === "finished") {
      router.push(`/results/${pin}${isHost ? "?host=1" : `?playerId=${playerId ?? ""}`}`);
    }
  }, [isHost, pin, playerId, router, session?.phase]);

  async function handleAnswer(answerIndex: number) {
    if (!playerId || !session?.currentQuestion || selectedIndex !== undefined) {
      return;
    }

    setSelectedIndex(answerIndex);
    setSubmitting(true);
    setActionError("");

    try {
      await fetchJson<SessionSnapshot>(`/api/sessions/${pin}/answer`, {
        method: "POST",
        body: JSON.stringify({ playerId, answerIndex })
      });
    } catch (submitError) {
      setSelectedIndex(undefined);
      setActionError(submitError instanceof Error ? submitError.message : "Unable to submit answer.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && !session) {
    return (
      <Shell title="Game On" subtitle="Loading live game state...">
        <div className="rounded-[2rem] bg-white p-8 text-center shadow-bubble">Loading game...</div>
      </Shell>
    );
  }

  if (error || !session) {
    return (
      <Shell title="Game On" subtitle="We couldn't load that game.">
        <div className="rounded-[2rem] bg-white p-8 text-center shadow-bubble">
          <p className="font-semibold text-berry">{error ?? "Session not found."}</p>
          <Link href="/" className="mt-4 inline-flex rounded-full bg-skyPop px-5 py-3 font-bold text-white">
            Back Home
          </Link>
        </div>
      </Shell>
    );
  }

  const currentQuestion = session.currentQuestion;
  const answered = selectedIndex !== undefined || typeof me?.lastAnswerIndex === "number";

  return (
    <Shell
      title={isHost ? "Host Dashboard" : "Question Time"}
      subtitle={isHost ? "Watch live progress and keep the energy up." : "Tap one answer before the timer runs out."}
    >
      {session.phase === "question" && currentQuestion ? (
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="grid gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <StatusCard label="PIN" value={session.pin} />
              <CountdownTimer endsAt={session.questionEndsAt} />
            </div>

            <QuestionCard question={currentQuestion}>
              {isHost ? (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {currentQuestion.answerOptions.map((option, index) => (
                      <div key={option} className="rounded-[1.5rem] bg-cream px-5 py-4 font-semibold text-navyInk">
                        {String.fromCharCode(65 + index)}. {option}
                      </div>
                    ))}
                  </div>
                  <div className="rounded-[1.5rem] bg-[#eef9ff] p-5">
                    <p className="font-semibold text-navyInk">{session.playersAnsweredCount} of {session.players.length} players answered</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <AnswerButtons
                    options={currentQuestion.answerOptions}
                    selectedIndex={selectedIndex}
                    disabled={answered || submitting}
                    onSelect={handleAnswer}
                  />
                  <div className="rounded-[1.5rem] bg-[#eef9ff] px-5 py-4 text-navyInk">
                    {answered ? "Answer locked in. Nice job." : "Pick the best answer before time runs out."}
                  </div>
                  {actionError ? <p className="rounded-2xl bg-berry/15 px-4 py-3 font-semibold text-berry">{actionError}</p> : null}
                </div>
              )}
            </QuestionCard>
          </div>

          <PlayerList players={session.players} />
        </div>
      ) : null}

      {session.phase === "leaderboard" ? (
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-6">
            <div className="rounded-[2rem] bg-white p-6 shadow-bubble">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-navyInk/55">Round Result</p>
              {isHost ? (
                <p className="mt-3 text-xl font-semibold text-navyInk">
                  Correct answer:{" "}
                  {session.currentQuestion
                    ? `${String.fromCharCode((session.currentQuestion.revealedAnswerIndex ?? 0) + 65)}. ${session.currentQuestion.answerOptions[session.currentQuestion.revealedAnswerIndex ?? 0]}`
                    : "Loading..."}
                </p>
              ) : (
                <>
                  <p className={`mt-3 text-2xl font-bold ${me?.lastCorrect ? "text-minty" : "text-berry"}`}>
                    {me?.lastCorrect ? "Correct!" : "Not this time"}
                  </p>
                  <p className="mt-2 text-navyInk/70">You earned {me?.lastPoints ?? 0} points this round.</p>
                </>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <StatusCard label="Your Score" value={me?.score ?? "-"} />
              <StatusCard label="Next Question" value="Soon..." />
            </div>
          </div>
          <LeaderboardTable entries={session.leaderboard} />
        </div>
      ) : null}
    </Shell>
  );
}
