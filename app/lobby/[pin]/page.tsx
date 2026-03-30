"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Shell } from "@/components/shell";
import { GamePinDisplay } from "@/components/game-pin-display";
import { PlayerList } from "@/components/player-list";
import { QRCodeCard } from "@/components/qr-code-card";
import { StatusCard } from "@/components/status-card";
import { fetchJson } from "@/lib/api";
import { useGameSession } from "@/lib/use-game-session";
import { makeJoinUrl } from "@/lib/utils";
import type { SessionSnapshot } from "@/types/game";

export default function LobbyPage() {
  return (
    <Suspense fallback={<Shell title="Game Lobby" subtitle="Loading the classroom room..."><div className="rounded-[2rem] bg-white p-8 text-center shadow-bubble">Loading lobby...</div></Shell>}>
      <LobbyPageContent />
    </Suspense>
  );
}

function LobbyPageContent() {
  const params = useParams<{ pin: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pin = params.pin;
  const playerId = searchParams.get("playerId") ?? undefined;
  const isHost = searchParams.get("host") === "1";
  const joinUrl = useMemo(() => makeJoinUrl(pin), [pin]);
  const { session, error, loading } = useGameSession({ pin, playerId });
  const [starting, setStarting] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (session?.phase === "question" || session?.phase === "leaderboard") {
      router.push(`/game/${pin}${isHost ? "?host=1" : `?playerId=${playerId ?? ""}`}`);
    }

    if (session?.phase === "finished") {
      router.push(`/results/${pin}${isHost ? "?host=1" : `?playerId=${playerId ?? ""}`}`);
    }
  }, [isHost, pin, playerId, router, session?.phase]);

  async function handleStart() {
    setStarting(true);
    setActionError("");

    try {
      await fetchJson<SessionSnapshot>(`/api/sessions/${pin}/start`, {
        method: "POST"
      });
    } catch (startError) {
      setActionError(startError instanceof Error ? startError.message : "Unable to start game.");
    } finally {
      setStarting(false);
    }
  }

  if (loading && !session) {
    return (
      <Shell title="Game Lobby" subtitle="Loading the classroom room...">
        <div className="rounded-[2rem] bg-white p-8 text-center shadow-bubble">Loading lobby...</div>
      </Shell>
    );
  }

  if (error || !session) {
    return (
      <Shell title="Lobby" subtitle="We couldn't load that room.">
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
    <Shell
      title="Game Lobby"
      subtitle={isHost ? "Share the PIN or QR code, then start when your players are ready." : "You're in. Hang tight for the teacher to start the game."}
    >
      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="grid gap-6">
          <GamePinDisplay pin={session.pin} />
          {isHost ? <QRCodeCard url={joinUrl} /> : null}
          <div className="grid gap-4 sm:grid-cols-3">
            <StatusCard label="Grade" value={session.settings.grade} />
            <StatusCard label="Topic" value={session.settings.topic} />
            <StatusCard label="Questions" value={session.settings.questionCount} />
          </div>
          {isHost ? (
            <button
              type="button"
              disabled={starting || session.players.length < 1}
              onClick={handleStart}
              className="rounded-[1.75rem] bg-gradient-to-r from-skyPop to-minty px-6 py-5 text-2xl font-bold text-white shadow-bubble transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {starting ? "Starting..." : "Start Game"}
            </button>
          ) : (
            <div className="rounded-[1.75rem] bg-white px-6 py-5 text-center shadow-bubble">
              <p className="font-[family-name:var(--font-heading)] text-2xl text-navyInk">Waiting for the host...</p>
            </div>
          )}
          {actionError ? <p className="rounded-2xl bg-berry/15 px-4 py-3 font-semibold text-berry">{actionError}</p> : null}
        </div>

        <PlayerList players={session.players} />
      </section>
    </Shell>
  );
}
