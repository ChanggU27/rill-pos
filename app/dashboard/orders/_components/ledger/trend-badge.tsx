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

  const tooltip = `${isPositive ? "+" : ""}${percent.toFixed(1)}% vs previous period`;

  if (isZero) {
    return (
      <span
        title={tooltip}
        className="inline-flex items-center text-[9px] font-medium text-neutral-400 shrink-0"
      >
        0%
      </span>
    );
  }

  const absPercent = Math.abs(percent);
  const formattedPercent =
    absPercent >= 1000
      ? "999+"
      : absPercent >= 10
      ? Math.round(absPercent)
      : absPercent.toFixed(1);

  return (
    <span
      title={tooltip}
      className={`inline-flex items-center gap-0.5 text-[9px] font-medium shrink-0 tabular-nums ${
        isGood ? "text-emerald-600" : "text-rose-600"
      }`}
    >
      <span className="text-[7.5px] leading-none select-none">
        {isPositive ? "▲" : "▼"}
      </span>
      <span>{formattedPercent}%</span>
    </span>
  );
}
