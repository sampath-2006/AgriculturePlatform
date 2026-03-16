import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import { supportTickets } from "../data/mockData";

export default function FarmerSupportPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Mock Feature Page"
        title="Farmer support"
        description="Mock support center UI with ticketing, agronomist requests, and issue prioritization widgets."
      />

      <SectionCard title="Support queue" description="Placeholder design for future live ticketing or feedback workflows.">
        <div className="space-y-4">
          {supportTickets.map((ticket) => (
            <div key={ticket} className="rounded-3xl border border-slate-100 bg-slate-50 p-5 text-sm text-slate-700">
              {ticket}
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
