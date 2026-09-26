interface TrendBadgeProps {
  current: number;
  previous: number;
  invert?: boolean;
}

export function TrendBadge({
  current,
  previous,
  invert = false,
}: TrendBadgeProps) {
  if (previous === 0 && current === 0) return null;

  let percent = 0;
  if (previous === 0) {
    percent = current > 0 ? 100 : 0;
  } else {
    percent = ((current - previous) / previous) * 100;
  }

  const isPositive = percent > 0;
  const isZero = Math.abs(percent) < 0.1;

  const isGood = invert ? !isPositive : isPositive;

  if (isZero) {
    return (
      <span className="inline-flex items-center text-[11px] font-mono font-medium text-neutral-400">
        0.0%
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[11px] font-mono font-semibold ${
        isGood ? "text-emerald-600" : "text-rose-600"
      }`}
    >
      <span>{isPositive ? "▲" : "▼"}</span>
      <span>{Math.abs(percent).toFixed(1)}%</span>
    </span>
  );
}
