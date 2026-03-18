import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import StatCard from "../components/common/StatCard";
import StatusBadge from "../components/common/StatusBadge";
import { getDiseaseResult } from "../utils/diseaseStorage";
import { parseDiseaseName } from "../utils/diseaseRecommendation";
import { getPlatformFertilizerSuggestion } from "../services/platformService";

export default function FertilizerSuggestionPage() {
  const diseaseResult = getDiseaseResult();
  const parsedDisease = parseDiseaseName(diseaseResult?.disease || "");
  const [form, setForm] = useState({
    crop: parsedDisease.crop || "Tomato",
    stage: "Vegetative",
    nitrogenStatus: "Medium",
    moisture: "Adequate",
    location: "your field",
  });
  const [suggestion, setSuggestion] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!parsedDisease.crop) {
      return;
    }

    setForm((current) => ({ ...current, crop: parsedDisease.crop }));
  }, [parsedDisease.crop]);

  useEffect(() => {
    async function loadSuggestion() {
      if (!diseaseResult?.disease) {
        return;
      }

      try {
        setIsLoading(true);
        setError("");
        const response = await getPlatformFertilizerSuggestion(form);
        setSuggestion(response.suggestion || "");
      } catch (loadError) {
        setError(loadError.response?.data?.error || "Unable to load fertilizer suggestion.");
      } finally {
        setIsLoading(false);
      }
    }

    loadSuggestion();
  }, [diseaseResult?.disease, form]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const recommendationStatus = useMemo(() => {
    if ((diseaseResult?.confidence || 0) >= 0.8) {
      return "Action Now";
    }
    if ((diseaseResult?.confidence || 0) >= 0.55) {
      return "Monitor Closely";
    }
    return "Review Result";
  }, [diseaseResult?.confidence]);

  if (!diseaseResult) {
    return (
      <div className="space-y-8">
      <PageHeader
        eyebrow="Nutrient Guidance"
        title="Fertilizer suggestion"
        description="Use the latest disease result to get supportive nutrient and field care guidance."
      />

        <SectionCard title="No disease result available" description="Check the crop first to unlock guidance here.">
          <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
            <StatusBadge tone="amber">Awaiting Disease Result</StatusBadge>
            <p className="mt-4 text-2xl font-semibold text-slate-950">
              Run disease detection before opening fertilizer guidance
            </p>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500">
              Once a plant issue is identified, this page will show crop-specific nutrient and care suggestions.
            </p>
            <Link
              to="/app/disease-detection"
              className="mt-6 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
            >
              Open Disease Detection
            </Link>
          </div>
        </SectionCard>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Nutrient Guidance"
        title="Fertilizer suggestion"
        description="Support your crop with fertilizer guidance based on the latest plant health result."
      />

      <SectionCard title="Plant health summary" description="A quick view of the latest crop issue and the recommended response level.">
        <div className="grid gap-5 xl:grid-cols-4">
          <StatCard
            label="Detected Disease"
            value={parsedDisease.condition || diseaseResult.disease}
            hint="The issue identified from the latest crop image."
          />
          <StatCard
            label="Crop"
            value={parsedDisease.crop || form.crop || "Unknown"}
            hint="The crop linked to the latest result."
          />
          <StatCard
            label="Confidence"
            value={`${((diseaseResult.confidence || 0) * 100).toFixed(2)}%`}
            hint="How strongly the result matches the uploaded image."
          />
          <StatCard
            label="Recommendation Status"
            value={recommendationStatus}
            hint="Use this as a quick guide for how urgently to respond."
          />
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <StatusBadge tone={(diseaseResult.confidence || 0) >= 0.8 ? "rose" : "amber"}>
            {(diseaseResult.confidence || 0) >= 0.8 ? "High Priority" : "Monitor"}
          </StatusBadge>
          <StatusBadge tone="blue">Guidance Ready</StatusBadge>
          <StatusBadge tone="emerald">{parsedDisease.condition || "Detected condition"}</StatusBadge>
        </div>
      </SectionCard>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <div className="space-y-6">
          <SectionCard title="Field details" description="Adjust crop stage, nitrogen level, moisture, and location for more relevant guidance.">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-slate-700">Crop</span>
                <input
                  name="crop"
                  value={form.crop}
                  onChange={handleChange}
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-slate-700">Location</span>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-slate-700">Crop stage</span>
                <select
                  name="stage"
                  value={form.stage}
                  onChange={handleChange}
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                >
                  <option value="Vegetative">Vegetative</option>
                  <option value="Flowering">Flowering</option>
                  <option value="Fruiting">Fruiting</option>
                  <option value="Maturity">Maturity</option>
                </select>
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-slate-700">Nitrogen status</span>
                <select
                  name="nitrogenStatus"
                  value={form.nitrogenStatus}
                  onChange={handleChange}
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </label>
              <label className="flex flex-col gap-2 md:col-span-2">
                <span className="text-sm font-medium text-slate-700">Field moisture</span>
                <select
                  name="moisture"
                  value={form.moisture}
                  onChange={handleChange}
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                >
                  <option value="Low">Low</option>
                  <option value="Adequate">Adequate</option>
                  <option value="High">High</option>
                </select>
              </label>
            </div>
          </SectionCard>

          <SectionCard title="Fertilizer guidance" description="Simple nutrient guidance based on the crop issue and field conditions.">
            <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
              <p className="text-sm leading-7 text-slate-600">
                {isLoading ? "Loading fertilizer guidance..." : suggestion || "Fertilizer guidance will appear here shortly."}
              </p>
            </div>

            {error ? (
              <div className="mt-4 rounded-3xl bg-rose-50 p-5 text-sm leading-7 text-rose-700">{error}</div>
            ) : null}
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title="Next steps" description="A simple way to use the result in the field.">
            <div className="space-y-4 text-sm leading-7 text-slate-600">
              <p>Review the detected disease and confidence before applying major corrective inputs.</p>
              <p>Adjust nitrogen and moisture inputs above to match real field conditions.</p>
              <p>Use this guidance as a planning aid before applying fertilizer in the field.</p>
            </div>
          </SectionCard>

          <SectionCard title="Consult expert" description="Escalate when the issue is spreading or when field symptoms are not matching the recommendation cleanly.">
            <div className="rounded-3xl bg-slate-950 p-6 text-white">
              <p className="text-sm leading-7 text-slate-300">
                If field spread is accelerating, confidence is low, or symptoms differ from this recommendation,
                consult an agronomist before major corrective fertilizer or treatment decisions.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/app/farmer-support"
                  className="rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400"
                >
                  Go To Farmer Support
                </Link>
                <Link
                  to="/app/disease-detection"
                  className="rounded-2xl border border-white/15 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Re-run Detection
                </Link>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
