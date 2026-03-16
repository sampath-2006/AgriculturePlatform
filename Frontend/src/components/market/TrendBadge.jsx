export default function TrendBadge({ changePercent }) {
  let toneClass = "bg-slate-100 text-slate-700";
  let label = "Stable";

  if (changePercent > 0.5) {
    toneClass = "bg-emerald-100 text-emerald-700";
    label = "Rising";
  } else if (changePercent < -0.5) {
    toneClass = "bg-rose-100 text-rose-700";
    label = "Falling";
  }

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${toneClass}`}>
      {label}
    </span>
  );
}
