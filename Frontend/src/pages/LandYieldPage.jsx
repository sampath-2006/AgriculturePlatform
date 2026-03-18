import { useState } from "react";
import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import StatCard from "../components/common/StatCard";
import { getYieldManagementProjection } from "../services/platformService";

export default function LandYieldPage() {
  const [form, setForm] = useState({
    area: "14",
    lastYield: "8.2",
    targetGrowth: "12",
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      setError("");
      const response = await getYieldManagementProjection({
        area: Number(form.area),
        lastYield: Number(form.lastYield),
        targetGrowth: Number(form.targetGrowth),
      });
      setResult(response);
    } catch (submitError) {
      setError(submitError.response?.data?.error || "Unable to calculate projected yield.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Yield Planning"
        title="Land and yield management"
        description="Estimate seasonal output based on your land area, past yield, and growth target."
      />

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <SectionCard
          title="Plan seasonal output"
          description="Provide cultivated area, previous yield, and target growth to estimate projected production."
        >
          <form className="grid gap-4 md:grid-cols-3" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-700">Area (acres)</span>
              <input
                type="number"
                step="any"
                name="area"
                value={form.area}
                onChange={handleChange}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                required
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-700">Last yield (qtl/acre)</span>
              <input
                type="number"
                step="any"
                name="lastYield"
                value={form.lastYield}
                onChange={handleChange}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                required
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-700">Target growth (%)</span>
              <input
                type="number"
                step="any"
                name="targetGrowth"
                value={form.targetGrowth}
                onChange={handleChange}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                required
              />
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="md:col-span-3 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Calculating projection..." : "Calculate Yield Projection"}
            </button>
          </form>

          {error ? (
            <div className="mt-4 rounded-3xl bg-rose-50 p-5 text-sm leading-7 text-rose-700">{error}</div>
          ) : null}
        </SectionCard>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-1">
          <StatCard label="Cultivated Area" value={`${form.area || 0} Acres`} hint="Current land area used in the projection." />
          <StatCard
            label="Projected Yield"
            value={result ? `${result.projectedYield} qtl` : "Run Calculation"}
            hint="Estimated output for the current plan."
          />
          <SectionCard title="Planning summary" description="A quick summary of your current estimate.">
            <p className="text-sm leading-7 text-slate-600">
              {result?.summary || "Submit the form to calculate projected yield and planning guidance."}
            </p>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
