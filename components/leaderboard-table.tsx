import type { LeaderboardEntry } from "@/types/game";

export function LeaderboardTable({ entries }: { entries: LeaderboardEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="rounded-[2rem] bg-white p-6 text-center shadow-bubble">
        <p className="font-semibold text-navyInk">Leaderboard will appear after the first question.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[2rem] bg-white shadow-bubble">
      <table className="min-w-full">
        <thead className="bg-navyInk text-left text-sm uppercase tracking-[0.2em] text-white/80">
          <tr>
            <th className="px-5 py-4">Rank</th>
            <th className="px-5 py-4">Player</th>
            <th className="px-5 py-4 text-right">Score</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.playerId} className="border-t border-navyInk/10">
              <td className="px-5 py-4 font-[family-name:var(--font-heading)] text-2xl text-navyInk">
                {entry.rank}
              </td>
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-black text-white"
                    style={{ backgroundColor: entry.color }}
                  >
                    {entry.nickname.slice(0, 1).toUpperCase()}
                  </div>
                  <span className="font-semibold text-navyInk">{entry.nickname}</span>
                </div>
              </td>
              <td className="px-5 py-4 text-right font-bold text-navyInk">{entry.score}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
