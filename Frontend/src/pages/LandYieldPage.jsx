import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import { landWidgets } from "../data/mockData";

export default function LandYieldPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Mock Feature Page"
        title="Land and yield management"
        description="A modern planning view for cultivated area, projected output, and resource efficiency."
      />

      <div className="grid gap-6 md:grid-cols-3">
        {landWidgets.map((widget) => (
          <SectionCard key={widget.title}>
            <p className="text-sm font-medium text-slate-500">{widget.title}</p>
            <p className="mt-4 text-3xl font-semibold text-slate-950">{widget.value}</p>
          </SectionCard>
        ))}
      </div>
    </div>
  );
}
