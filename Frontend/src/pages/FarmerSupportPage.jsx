import { useEffect, useState } from "react";
import OptionalLoginPrompt from "../components/common/OptionalLoginPrompt";
import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import StatusBadge from "../components/common/StatusBadge";
import { getPlatformDashboard, getSupportedLocations } from "../services/platformService";

export default function FarmerSupportPage() {
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState("amaravati");
  const [supportTickets, setSupportTickets] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLocations() {
      try {
        const response = await getSupportedLocations();
        setLocations(response.locations || []);
      } catch (loadError) {
        setError(loadError.response?.data?.error || "Unable to load locations.");
      }
    }

    loadLocations();
  }, []);

  useEffect(() => {
    async function loadSupportTickets() {
      try {
        setError("");
        const response = await getPlatformDashboard(selectedLocation);
        setSupportTickets(response.support_tickets || []);
      } catch (loadError) {
        setError(loadError.response?.data?.error || "Unable to load support queue.");
      }
    }

    loadSupportTickets();
  }, [selectedLocation]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Field Support"
        title="Farmer support"
        description="View local support updates, field reminders, and advisory notes for your selected location."
      />

      <OptionalLoginPrompt
        title="Login to keep support activity tied to your account"
        description="You can view support updates as a guest. Sign in if you want account-linked history or future personalized support features."
      />

      <SectionCard title="Support queue" description="Current support items for the selected location.">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
            <span className="font-medium">Location</span>
            <select
              value={selectedLocation}
              onChange={(event) => setSelectedLocation(event.target.value)}
              className="bg-transparent font-semibold text-slate-950 outline-none"
            >
              {locations.map((location) => {
                const normalizedValue = location.name.toLowerCase();
                return (
                  <option key={normalizedValue} value={normalizedValue}>
                    {location.name}, {location.state}
                  </option>
                );
              })}
            </select>
          </label>
          <StatusBadge tone="blue">{supportTickets.length} Active Items</StatusBadge>
        </div>

        {error ? (
          <div className="mb-4 rounded-3xl bg-rose-50 p-5 text-sm leading-7 text-rose-700">{error}</div>
        ) : null}

        <div className="space-y-4">
          {supportTickets.map((ticket) => (
            <div key={ticket} className="rounded-3xl border border-slate-100 bg-slate-50 p-5 text-sm text-slate-700">
              {ticket}
            </div>
          ))}
        </div>

        {!supportTickets.length && !error ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">
            No support tickets are available for this location yet.
          </div>
        ) : null}
      </SectionCard>
    </div>
  );
}
