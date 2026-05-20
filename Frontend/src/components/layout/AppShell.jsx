import { Link, NavLink, Outlet } from "react-router-dom";
import { useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import OptionalLoginPrompt from "../common/OptionalLoginPrompt";
import Footer from "./Footer";

const navigation = [
  { label: "Dashboard", to: "/app/dashboard" },
  { label: "Crop Recommendation", to: "/app/crop-recommendation" },
  { label: "Disease Detection", to: "/app/disease-detection" },
  { label: "Weather Insights", to: "/app/weather-insights" },
  { label: "Agriculture News", to: "/app/agriculture-news" },
  { label: "Fertilizer Suggestion", to: "/app/fertilizer-suggestion" },
  { label: "Market Price Tracking", to: "/app/market-prices" },
  { label: "Price Comparison & Insights", to: "/app/price-comparison" },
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
  const { user, isAuthenticated, logout } = useAuth();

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
              <p className="text-xs uppercase tracking-[0.3em] text-emerald-300">FieldScholar</p>
              <h1 className="mt-3 text-2xl font-semibold">FieldScholar</h1>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Weather, crop planning, plant health, and field guidance in one place.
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
              Check today's tools and plan the next step for your fields.
            </p>
          </div>

          <nav className="mt-8 space-y-2">
            {navigation.map((item) => (
              <NavItem key={item.to} item={item} onClick={() => setSidebarOpen(false)} />
            ))}
          </nav>

          {isAuthenticated ? (
            <div className="mt-8 rounded-3xl border border-emerald-400/20 bg-emerald-400/10 p-4">
              <p className="text-xs uppercase tracking-[0.25em] text-emerald-200">Signed In</p>
              <p className="mt-3 font-semibold">{user?.name || "FieldScholar User"}</p>
              <p className="mt-2 text-sm text-emerald-100">{user?.email || ""}</p>
              <button
                type="button"
                onClick={logout}
                className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Log Out
              </button>
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.25em] text-emerald-200">Guest Access</p>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                Explore every main tool now. Sign in later to keep your workspace personalized.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  to="/login"
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-400"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          )}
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
                  <p className="text-xs uppercase tracking-[0.28em] text-emerald-600">Smart Farming Platform</p>
                  <p className="text-sm text-slate-500">Simple tools for everyday farm decisions</p>
                </div>
              </div>

              {isAuthenticated ? (
                <div className="hidden items-center gap-3 md:flex">
                  <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm">
                    Hello, {user?.name || "Farmer"}
                  </div>
                  <button
                    type="button"
                    onClick={logout}
                    className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-600"
                  >
                    Log Out
                  </button>
                </div>
              ) : (
                <div className="hidden items-center gap-3 md:flex">
                  <Link
                    to="/login"
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="rounded-2xl bg-slate-950 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-600"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </header>

          <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
            <div className="mb-6">
              <OptionalLoginPrompt compact />
            </div>
            <Outlet />
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}
