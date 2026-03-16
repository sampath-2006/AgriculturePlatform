import { Link } from "react-router-dom";

const landingCards = [
  {
    title: "Crop Recommendation",
    description: "Turn soil nutrients and climate values into crop suitability decisions.",
    route: "/app/crop-recommendation",
  },
  {
    title: "Disease Detection",
    description: "Upload crop imagery and detect plant disease classes with confidence output.",
    route: "/app/disease-detection",
  },
  {
    title: "Decision Dashboard",
    description: "Explore weather, fertilizer, market, support, and land-yield modules in one place.",
    route: "/app/dashboard",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.12),_transparent_30%),linear-gradient(180deg,_#062b1f_0%,_#0f172a_45%,_#111827_100%)] px-4 py-6 text-white md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-10">
        <header className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur md:p-8">
          <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-emerald-300">
                Agriculture Platform
              </p>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white md:text-6xl">
                Modern agricultural intelligence for crop decisions and plant health.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 md:text-lg">
                Built with React, Vite, JavaScript, and Tailwind CSS as a cleaner, premium,
                agriculture-focused frontend. Crop recommendation and disease detection are
                prioritized as live backend-connected experiences.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/app/dashboard"
                  className="rounded-2xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
                >
                  Enter Dashboard
                </Link>
                <a
                  href="https://github.com/sampath-2006"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-2xl border border-white/15 px-6 py-3 text-sm font-semibold text-white/90 transition hover:bg-white/10"
                >
                  View GitHub
                </a>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3 lg:w-[34rem] lg:grid-cols-1">
              {landingCards.map((card) => (
                <div key={card.title} className="rounded-3xl border border-white/10 bg-black/20 p-5">
                  <p className="text-xs uppercase tracking-[0.25em] text-emerald-300">Feature</p>
                  <h2 className="mt-4 text-xl font-semibold">{card.title}</h2>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{card.description}</p>
                  <Link
                    to={card.route}
                    className="mt-5 inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
                  >
                    Open
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </header>
      </div>
    </div>
  );
}
