interface Props {
  value: number; // 0–100
  className?: string;
}

export default function ProgressBar({ value, className = "" }: Props) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div className={`h-1 w-full rounded-full bg-wire ${className}`}>
      <div
        className="h-1 rounded-full bg-gold transition-all"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
