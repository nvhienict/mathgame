import type { Player } from "@/types/game";

export function PlayerList({ players }: { players: Player[] }) {
  if (players.length === 0) {
    return (
      <div className="rounded-[2rem] bg-white p-6 text-center shadow-bubble">
        <p className="text-lg font-semibold text-navyInk">No players yet</p>
        <p className="mt-2 text-navyInk/65">Kids who join will appear here right away.</p>
      </div>
    );
  }

  return (
    <div className="rounded-[2rem] bg-white p-6 shadow-bubble">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-[family-name:var(--font-heading)] text-2xl text-navyInk">Players</h2>
        <span className="rounded-full bg-minty/25 px-4 py-2 text-sm font-bold text-navyInk">
          {players.length} joined
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {players.map((player) => (
          <div key={player.id} className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-3">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-full text-lg font-bold text-white"
              style={{ backgroundColor: player.color }}
            >
              {player.nickname.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-navyInk">{player.nickname}</p>
              <p className="text-sm text-navyInk/60">{player.score} pts</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
