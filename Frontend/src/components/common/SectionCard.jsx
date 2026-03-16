export default function SectionCard({ title, description, children, className = "" }) {
  return (
    <section
      className={`rounded-3xl border border-white/60 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur ${className}`}
    >
      {(title || description) ? (
        <div className="mb-6">
          {title ? <h2 className="text-xl font-semibold text-slate-950">{title}</h2> : null}
          {description ? <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
