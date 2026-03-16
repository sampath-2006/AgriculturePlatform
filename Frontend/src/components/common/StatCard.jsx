export default function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-3xl border border-emerald-100 bg-white/85 p-6 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">{value}</p>
      <p className="mt-3 text-sm leading-6 text-slate-600">{hint}</p>
    </div>
  );
}
