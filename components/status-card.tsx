export function StatusCard({
  label,
  value
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-[1.75rem] bg-white px-5 py-4 shadow-bubble">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-navyInk/55">{label}</p>
      <p className="mt-2 font-[family-name:var(--font-heading)] text-3xl text-navyInk">{value}</p>
    </div>
  );
}
