"use client";

import { useEffect, useState } from "react";
import { formatMs } from "@/lib/utils";

export function CountdownTimer({ endsAt }: { endsAt?: number }) {
  const [remaining, setRemaining] = useState(() => Math.max(0, (endsAt ?? Date.now()) - Date.now()));

  useEffect(() => {
    if (!endsAt) {
      return;
    }

    const timer = window.setInterval(() => {
      setRemaining(Math.max(0, endsAt - Date.now()));
    }, 250);

    return () => window.clearInterval(timer);
  }, [endsAt]);

  const urgent = remaining < 5_000;

  return (
    <div
      className={`rounded-full px-5 py-3 text-lg font-bold shadow-bubble ${
        urgent ? "animate-pulseGlow bg-berry text-white" : "bg-white text-navyInk"
      }`}
    >
      {formatMs(remaining)}
    </div>
  );
}
