"use client";

import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Shell } from "@/components/shell";
import { fetchJson } from "@/lib/api";
import type { Player, SessionSnapshot } from "@/types/game";

export default function JoinPage() {
  return (
    <Suspense fallback={<Shell title="Join Game" subtitle="Loading join form..."><div className="rounded-[2rem] bg-white p-8 text-center shadow-bubble">Loading...</div></Shell>}>
      <JoinPageContent />
    </Suspense>
  );
}

function JoinPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefilledPin = useMemo(() => searchParams.get("pin") ?? "", [searchParams]);
  const [pin, setPin] = useState(prefilledPin);
  const [nickname, setNickname] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleJoin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetchJson<{ player: Player; snapshot: SessionSnapshot }>(`/api/sessions/${pin}/join`, {
        method: "POST",
        body: JSON.stringify({ nickname })
      });

      const encodedName = encodeURIComponent(response.player.nickname);
      router.push(`/lobby/${response.snapshot.pin}?playerId=${response.player.id}&nickname=${encodedName}`);
    } catch (joinError) {
      setError(joinError instanceof Error ? joinError.message : "Unable to join game.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Shell title="Join Game" subtitle="Enter the game PIN and choose a nickname to hop into the lobby.">
      <form onSubmit={handleJoin} className="mx-auto w-full max-w-xl rounded-[2rem] bg-white p-8 shadow-bubble">
        <label className="block">
          <span className="mb-2 block text-sm font-bold uppercase tracking-[0.2em] text-navyInk/60">Game PIN</span>
          <input
            value={pin}
            onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 6))}
            className="w-full rounded-2xl border-2 border-skyPop/20 bg-cream px-4 py-4 text-center text-3xl font-black tracking-[0.3em] text-navyInk outline-none focus:border-skyPop"
            placeholder="123456"
            inputMode="numeric"
          />
        </label>

        <label className="mt-6 block">
          <span className="mb-2 block text-sm font-bold uppercase tracking-[0.2em] text-navyInk/60">Nickname</span>
          <input
            value={nickname}
            onChange={(event) => setNickname(event.target.value.slice(0, 16))}
            className="w-full rounded-2xl border-2 border-mango/30 bg-cream px-4 py-4 text-lg font-semibold text-navyInk outline-none focus:border-mango"
            placeholder="MathHero"
          />
        </label>

        {error ? <p className="mt-6 rounded-2xl bg-berry/15 px-4 py-3 font-semibold text-berry">{error}</p> : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-8 w-full rounded-[1.75rem] bg-gradient-to-r from-mango to-berry px-6 py-5 text-2xl font-bold text-white shadow-bubble transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? "Joining..." : "Join Lobby"}
        </button>
      </form>
    </Shell>
  );
}
