"use client";

import { useEffect, useState } from "react";
import { fetchJson } from "@/lib/api";
import { getSocket } from "@/lib/socket";
import type { SessionSnapshot } from "@/types/game";

interface UseGameSessionOptions {
  pin: string;
  playerId?: string;
}

export function useGameSession({ pin, playerId }: UseGameSessionOptions) {
  const [session, setSession] = useState<SessionSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const search = playerId ? `?playerId=${playerId}` : "";
        const nextSession = await fetchJson<SessionSnapshot>(`/api/sessions/${pin}${search}`);
        if (!cancelled) {
          setSession(nextSession);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load session.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    const socket = getSocket();
    socket.emit("session:join", { pin, playerId });

    const onSessionUpdate = (nextSession: SessionSnapshot) => {
      if (nextSession.pin === pin) {
        setSession(nextSession);
      }
    };

    socket.on("session:update", onSessionUpdate);

    return () => {
      cancelled = true;
      socket.emit("session:leave", { pin, playerId });
      socket.off("session:update", onSessionUpdate);
    };
  }, [pin, playerId]);

  return { session, error, loading, setSession };
}
