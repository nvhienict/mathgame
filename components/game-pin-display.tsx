export function GamePinDisplay({ pin }: { pin: string }) {
  return (
    <div className="rounded-[2rem] bg-navyInk px-6 py-5 text-center text-white shadow-bubble">
      <p className="text-sm uppercase tracking-[0.3em] text-white/70">Game PIN</p>
      <p className="mt-2 font-[family-name:var(--font-heading)] text-4xl tracking-[0.35em]">{pin}</p>
    </div>
  );
}
