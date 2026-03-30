"use client";

import { useEffect, useState } from "react";
import { fetchJson } from "@/lib/api";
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
    let timer: number | null = null;

    async function load(isBackgroundRefresh = false) {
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
        if (!cancelled && !isBackgroundRefresh) {
          setLoading(false);
        }
      }
    }

    load();

    timer = window.setInterval(() => {
      load(true);
    }, 2000);

    return () => {
      cancelled = true;
      if (timer) {
        window.clearInterval(timer);
      }
    };
  }, [pin, playerId]);

  return { session, error, loading, setSession };
}
