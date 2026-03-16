import { Link } from "react-router-dom";
import { useMemo } from "react";
import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import StatCard from "../components/common/StatCard";
import StatusBadge from "../components/common/StatusBadge";
import { getDiseaseResult } from "../utils/diseaseStorage";
import {
  getPriorityTone,
  getRecommendationByDisease,
  parseDiseaseName,
} from "../utils/diseaseRecommendation";

function ListBlock({ title, items }) {
  return (
    <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
      <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
      <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-600">
        {items.map((item) => (
          <li key={item} className="flex gap-3">
            <span className="mt-2 h-2 w-2 rounded-full bg-emerald-500" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function FertilizerSuggestionPage() {
  const diseaseResult = getDiseaseResult();

  const recommendation = useMemo(() => {
    if (!diseaseResult?.disease) {
      return null;
    }
    return getRecommendationByDisease(diseaseResult.disease);
  }, [diseaseResult]);

  const parsedDisease = parseDiseaseName(diseaseResult?.disease || "");

  if (!diseaseResult || !recommendation) {
    return (
      <div className="space-y-8">
        <PageHeader
          eyebrow="Recommendation Engine"
          title="Fertilizer suggestion"
          description="This page reads the latest disease detection result and turns it into nutrient, fertilizer, and treatment guidance."
        />

        <SectionCard title="No disease result available" description="Run disease detection first to generate a recommendation plan.">
          <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
            <StatusBadge tone="amber">Awaiting Disease Result</StatusBadge>
            <p className="mt-4 text-2xl font-semibold text-slate-950">
              Run disease detection before opening fertilizer guidance
            </p>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500">
              This feature becomes active after the Disease Detection page saves a prediction result.
              Once you detect a disease, this page will automatically load crop-specific nutrient and
              treatment recommendations.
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
        eyebrow="Recommendation Engine"
        title="Fertilizer suggestion"
        description="Disease-aware nutrient and fertilizer guidance generated from the latest detection result. This uses a rule-based mock engine today and is structured for future backend integration."
      />

      <SectionCard title="Detected issue summary" description="Top-level recommendation state derived from the disease result coming from the Disease Detection module.">
        <div className="grid gap-5 xl:grid-cols-4">
          <StatCard
            label="Detected Disease"
            value={recommendation.displayTitle}
            hint="Mapped from the latest detected disease string."
          />
          <StatCard
            label="Crop"
            value={recommendation.crop || parsedDisease.crop || "Unknown"}
            hint="Crop name inferred from the disease result."
          />
          <StatCard
            label="Confidence"
            value={`${((diseaseResult.confidence || 0) * 100).toFixed(2)}%`}
            hint="Prediction confidence returned by the disease detection model."
          />
          <StatCard
            label="Recommendation Status"
            value={recommendation.priority === "high" ? "Action Now" : recommendation.priority === "preventive" ? "Preventive" : "Monitor"}
            hint={recommendation.recommendationStatus}
          />
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <StatusBadge tone={getPriorityTone(recommendation.priority)}>
            {recommendation.priority === "high" ? "High Priority" : recommendation.priority === "preventive" ? "Preventive" : "Monitor"}
          </StatusBadge>
          <StatusBadge tone="blue">{recommendation.conditionType}</StatusBadge>
          <StatusBadge tone="emerald">{parsedDisease.condition || recommendation.displayTitle}</StatusBadge>
        </div>
      </SectionCard>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <div className="space-y-6">
          <SectionCard title="Recommendation sections" description="Action-oriented guidance organized for agronomic follow-up.">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                <h3 className="text-lg font-semibold text-slate-950">Immediate action</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{recommendation.immediateAction}</p>
              </div>
              <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                <h3 className="text-lg font-semibold text-slate-950">Nutrient support</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{recommendation.nutrientSupport}</p>
              </div>
              <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                <h3 className="text-lg font-semibold text-slate-950">Fertilizer suggestion</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{recommendation.fertilizerRecommendation}</p>
              </div>
              <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                <h3 className="text-lg font-semibold text-slate-950">Spray / treatment support</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{recommendation.treatmentGuidance}</p>
              </div>
              <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5 md:col-span-2">
                <h3 className="text-lg font-semibold text-slate-950">Soil care advice</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{recommendation.soilCareAdvice}</p>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Recommended workflow" description="Stage-wise cards to help the grower respond in sequence.">
            <div className="grid gap-4 md:grid-cols-3">
              {recommendation.stageCards.map((stageCard) => (
                <div key={stageCard.title} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600">{stageCard.title}</p>
                  <p className="mt-4 text-sm leading-7 text-slate-600">{stageCard.detail}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>

        <div className="space-y-6">
          <ListBlock title="Precautions" items={recommendation.precautions} />

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-1">
            <ListBlock title="Do" items={recommendation.dos} />
            <ListBlock title="Don't" items={recommendation.donts} />
          </div>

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
