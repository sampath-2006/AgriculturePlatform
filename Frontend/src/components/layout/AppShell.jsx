import { NavLink, Outlet } from "react-router-dom";
import { useMemo, useState } from "react";

const navigation = [
  { label: "Dashboard", to: "/app/dashboard" },
  { label: "Crop Recommendation", to: "/app/crop-recommendation" },
  { label: "Disease Detection", to: "/app/disease-detection" },
  { label: "Weather Insights", to: "/app/weather-insights" },
  { label: "Fertilizer Suggestion", to: "/app/fertilizer-suggestion" },
  { label: "Market Price Tracking", to: "/app/market-prices" },
  { label: "Farmer Support", to: "/app/farmer-support" },
  { label: "Land & Yield", to: "/app/land-yield" },
];

function NavItem({ item, onClick }) {
  return (
    <NavLink
      to={item.to}
      onClick={onClick}
      className={({ isActive }) =>
        `group flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition ${
          isActive
            ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
            : "text-slate-600 hover:bg-white hover:text-slate-950"
        }`
      }
    >
      <span>{item.label}</span>
      <span className="text-xs opacity-60 group-hover:opacity-100">Go</span>
    </NavLink>
  );
}

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const todayLabel = useMemo(
    () =>
      new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }).format(new Date()),
    []
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.08),_transparent_30%),linear-gradient(180deg,_#eff6ef_0%,_#f8fafc_100%)]">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-80 shrink-0 border-r border-white/70 bg-slate-950 px-6 py-6 text-white shadow-2xl transition-transform duration-300 lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-emerald-300">Agriculture Platform</p>
              <h1 className="mt-3 text-2xl font-semibold">AgriSphere</h1>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Field intelligence, crop prediction, plant health, and planning in one dashboard.
              </p>
            </div>
            <button
              type="button"
              className="rounded-full border border-white/10 px-3 py-2 text-xs lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              Close
            </button>
          </div>

          <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.25em] text-emerald-300">Today</p>
            <p className="mt-3 text-xl font-semibold">{todayLabel}</p>
            <p className="mt-2 text-sm text-slate-300">
              Crop recommendation and disease detection are connected to your Flask backend.
            </p>
          </div>

          <nav className="mt-8 space-y-2">
            {navigation.map((item) => (
              <NavItem key={item.to} item={item} onClick={() => setSidebarOpen(false)} />
            ))}
          </nav>

          <div className="mt-8 rounded-3xl border border-emerald-400/20 bg-emerald-400/10 p-4">
            <p className="text-xs uppercase tracking-[0.25em] text-emerald-200">Developer</p>
            <p className="mt-3 font-semibold">PONDURU SAMPATH KUMAR</p>
            <a
              href="mailto:sampathkumarponduru69@gmail.com"
              className="mt-2 block text-sm text-emerald-100 hover:text-white"
            >
              sampathkumarponduru69@gmail.com
            </a>
          </div>
        </aside>

        <div className="flex min-h-screen flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-white/70 bg-white/80 backdrop-blur">
            <div className="flex items-center justify-between gap-4 px-4 py-4 md:px-8">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm lg:hidden"
                  onClick={() => setSidebarOpen(true)}
                >
                  Menu
                </button>
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-emerald-600">Modern Agriculture SaaS</p>
                  <p className="text-sm text-slate-500">Responsive frontend with reusable feature pages</p>
                </div>
              </div>

              <div className="hidden items-center gap-3 md:flex">
                <a
                  href="https://github.com/sampath-2006"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
                >
                  GitHub
                </a>
                <a
                  href="https://www.linkedin.com/in/sampath-kumar-ponduru-5aa694356/"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-600"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
