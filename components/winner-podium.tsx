import type { LeaderboardEntry } from "@/types/game";

const podiumHeights = ["h-28", "h-20", "h-16"];
const podiumOrder = [1, 0, 2];

export function WinnerPodium({ winners }: { winners: LeaderboardEntry[] }) {
  if (winners.length === 0) {
    return null;
  }

  return (
    <div className="rounded-[2rem] bg-white p-6 shadow-bubble">
      <h2 className="mb-8 text-center font-[family-name:var(--font-heading)] text-3xl text-navyInk">Top 3 Winners</h2>
      <div className="grid items-end gap-4 sm:grid-cols-3">
        {podiumOrder.map((winnerIndex, visualIndex) => {
          const winner = winners[winnerIndex];
          if (!winner) {
            return <div key={visualIndex} />;
          }

          return (
            <div key={winner.playerId} className="text-center">
              <div
                className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full text-xl font-black text-white"
                style={{ backgroundColor: winner.color }}
              >
                {winner.nickname.slice(0, 1).toUpperCase()}
              </div>
              <p className="font-semibold text-navyInk">{winner.nickname}</p>
              <p className="mb-4 text-sm text-navyInk/60">{winner.score} pts</p>
              <div
                className={`flex ${podiumHeights[winnerIndex]} items-center justify-center rounded-t-[1.5rem] bg-gradient-to-b from-mango to-berry text-3xl font-black text-white`}
              >
                {winner.rank}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
