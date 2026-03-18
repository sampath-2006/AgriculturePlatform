export default function NewsCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[28px] border border-white/70 bg-white shadow-[0_22px_60px_rgba(15,23,42,0.06)]">
      <div className="h-52 animate-pulse bg-slate-100" />
      <div className="space-y-4 p-5">
        <div className="h-4 w-32 animate-pulse rounded-full bg-slate-100" />
        <div className="space-y-3">
          <div className="h-6 w-full animate-pulse rounded-xl bg-slate-100" />
          <div className="h-6 w-4/5 animate-pulse rounded-xl bg-slate-100" />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-full animate-pulse rounded-xl bg-slate-100" />
          <div className="h-4 w-11/12 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-4 w-3/4 animate-pulse rounded-xl bg-slate-100" />
        </div>
        <div className="h-10 w-28 animate-pulse rounded-full bg-slate-100" />
      </div>
    </div>
  );
}
