import StatusBadge from "../common/StatusBadge";

export default function WeatherMetricCard({ label, value, detail, tone = "blue" }) {
  return (
    <div className="rounded-3xl border border-slate-100 bg-white/90 p-5 shadow-sm">
      <StatusBadge tone={tone}>{label}</StatusBadge>
      <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">{value}</p>
      <p className="mt-3 text-sm leading-6 text-slate-600">{detail}</p>
    </div>
  );
}
