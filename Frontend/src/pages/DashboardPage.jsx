import { Link } from "react-router-dom";
import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import StatCard from "../components/common/StatCard";
import StatusBadge from "../components/common/StatusBadge";
import { dashboardHighlights, dashboardStats, marketRows, weatherWidgets } from "../data/mockData";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Platform Overview"
        title="Agriculture operations dashboard"
        description="A modern agriculture workspace inspired by information-rich agricultural platforms, redesigned as a cleaner, premium, and responsive SaaS interface."
        actions={
          <>
            <Link
              to="/app/crop-recommendation"
              className="rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
            >
              Open Crop Module
            </Link>
            <Link
              to="/app/disease-detection"
              className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
            >
              Open Disease Module
            </Link>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-3">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <SectionCard
          title="Priority modules"
          description="These are the most important API-backed modules in your current platform."
        >
          <div className="grid gap-4 md:grid-cols-3">
            {dashboardHighlights.map((item) => (
              <div key={item.title} className="rounded-3xl border border-slate-100 bg-slate-50/80 p-5">
                <StatusBadge tone="emerald">{item.subtitle}</StatusBadge>
                <h3 className="mt-4 text-xl font-semibold text-slate-950">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
                <Link
                  to={item.route}
                  className="mt-5 inline-flex rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600"
                >
                  Open module
                </Link>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Weather signal panel"
          description="Mock widgets styled for a modern operations console."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {weatherWidgets.map((widget) => (
              <div key={widget.label} className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                <StatusBadge tone={widget.tone}>{widget.label}</StatusBadge>
                <p className="mt-4 text-2xl font-semibold text-slate-950">{widget.value}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Market price snapshot"
        description="Placeholder market view widgets for the future live data integration."
      >
        <div className="overflow-hidden rounded-3xl border border-slate-100">
          <div className="grid grid-cols-4 bg-slate-950 px-6 py-4 text-sm font-semibold text-white">
            <span>Crop</span>
            <span>Market</span>
            <span>Price</span>
            <span>Change</span>
          </div>
          {marketRows.map((row) => (
            <div
              key={`${row.crop}-${row.market}`}
              className="grid grid-cols-4 border-t border-slate-100 bg-white px-6 py-4 text-sm text-slate-700"
            >
              <span>{row.crop}</span>
              <span>{row.market}</span>
              <span>{row.price}</span>
              <span className={row.change.startsWith("-") ? "text-rose-600" : "text-emerald-600"}>
                {row.change}
              </span>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
