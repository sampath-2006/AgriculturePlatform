import StatusBadge from "../common/StatusBadge";

function formatPublishedTime(value) {
  if (!value) {
    return "Recently shared";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getCategoryTone(category) {
  const tones = {
    crops: "emerald",
    weather: "blue",
    government: "amber",
    technology: "rose",
    markets: "emerald",
    all: "blue",
  };

  return tones[category] || "blue";
}

function getCategoryLabel(category) {
  const labels = {
    crops: "Crops",
    weather: "Weather",
    government: "Policies",
    technology: "Technology",
    markets: "Markets",
    all: "Agriculture",
  };

  return labels[category] || "Agriculture";
}

export default function NewsCard({ article }) {
  return (
    <article className="group overflow-hidden rounded-[28px] border border-white/70 bg-white shadow-[0_22px_60px_rgba(15,23,42,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_70px_rgba(15,23,42,0.12)]">
      <div className="relative h-52 overflow-hidden bg-slate-100">
        {article.image ? (
          <img
            src={article.image}
            alt={article.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,_rgba(16,185,129,0.14),_rgba(15,23,42,0.06))] px-6 text-center text-sm font-medium text-slate-600">
            Fresh farming news
          </div>
        )}
        <div className="absolute left-4 top-4">
          <StatusBadge tone={getCategoryTone(article.category)}>
            {getCategoryLabel(article.category)}
          </StatusBadge>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500">
          <span>{article.sourceName}</span>
          <span className="h-1 w-1 rounded-full bg-slate-300" />
          <span>{formatPublishedTime(article.publishedAt)}</span>
        </div>

        <div>
          <h3 className="text-xl font-semibold leading-8 text-slate-950">{article.title}</h3>
          <p className="mt-3 text-sm leading-7 text-slate-600">{article.description}</p>
        </div>

        <a
          href={article.link}
          target="_blank"
          rel="noreferrer"
          className="inline-flex rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600"
        >
          Read more
        </a>
      </div>
    </article>
  );
}
