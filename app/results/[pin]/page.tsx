"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { LeaderboardTable } from "@/components/leaderboard-table";
import { Shell } from "@/components/shell";
import { WinnerPodium } from "@/components/winner-podium";
import { fetchJson } from "@/lib/api";
import { useGameSession } from "@/lib/use-game-session";
import type { SessionSnapshot } from "@/types/game";

export default function ResultsPage() {
  return (
    <Suspense fallback={<Shell title="Results" subtitle="Loading final scores..."><div className="rounded-[2rem] bg-white p-8 text-center shadow-bubble">Loading results...</div></Shell>}>
      <ResultsPageContent />
    </Suspense>
  );
}

function ResultsPageContent() {
  const params = useParams<{ pin: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pin = params.pin;
  const playerId = searchParams.get("playerId") ?? undefined;
  const isHost = searchParams.get("host") === "1";
  const { session, error, loading } = useGameSession({ pin, playerId });
  const [restarting, setRestarting] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (session?.phase === "lobby") {
      router.push(`/lobby/${pin}${isHost ? "?host=1" : `?playerId=${playerId ?? ""}`}`);
    }

    if (session?.phase === "question" || session?.phase === "leaderboard") {
      router.push(`/game/${pin}${isHost ? "?host=1" : `?playerId=${playerId ?? ""}`}`);
    }
  }, [isHost, pin, playerId, router, session?.phase]);

  async function handlePlayAgain() {
    setRestarting(true);
    setActionError("");

    try {
      await fetchJson<SessionSnapshot>(`/api/sessions/${pin}/play-again`, {
        method: "POST"
      });
    } catch (playAgainError) {
      setActionError(playAgainError instanceof Error ? playAgainError.message : "Unable to restart game.");
    } finally {
      setRestarting(false);
    }
  }

  if (loading && !session) {
    return (
      <Shell title="Results" subtitle="Loading final scores...">
        <div className="rounded-[2rem] bg-white p-8 text-center shadow-bubble">Loading results...</div>
      </Shell>
    );
  }

  if (error || !session) {
    return (
      <Shell title="Results" subtitle="We couldn't load those results.">
        <div className="rounded-[2rem] bg-white p-8 text-center shadow-bubble">
          <p className="font-semibold text-berry">{error ?? "Session not found."}</p>
          <Link href="/" className="mt-4 inline-flex rounded-full bg-skyPop px-5 py-3 font-bold text-white">
            Back Home
          </Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell title="Final Results" subtitle="Nice work, mathematicians. Here's the final leaderboard.">
      <div className="grid gap-6">
        <WinnerPodium winners={session.winners} />
        <LeaderboardTable entries={session.leaderboard} />
        <div className="flex flex-wrap justify-center gap-4">
          {isHost ? (
            <button
              type="button"
              onClick={handlePlayAgain}
              disabled={restarting}
              className="rounded-full bg-gradient-to-r from-skyPop to-minty px-6 py-4 text-lg font-bold text-white shadow-bubble disabled:cursor-not-allowed disabled:opacity-70"
            >
              {restarting ? "Resetting..." : "Play Again"}
            </button>
          ) : null}
          <Link href="/" className="rounded-full bg-white px-6 py-4 text-lg font-bold text-navyInk shadow-bubble">
            Home
          </Link>
        </div>
        {actionError ? <p className="mx-auto rounded-2xl bg-berry/15 px-4 py-3 font-semibold text-berry">{actionError}</p> : null}
      </div>
    </Shell>
  );
}
