import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import OptionalLoginPrompt from "../components/common/OptionalLoginPrompt";
import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import StatCard from "../components/common/StatCard";
import StatusBadge from "../components/common/StatusBadge";
import { dashboardHighlights } from "../data/mockData";
import { getSupportedLocations, getPlatformDashboard } from "../services/platformService";
import { getWeatherByCity } from "../services/weatherService";
import { getMarketPrices } from "../services/marketService";

export default function DashboardPage() {
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState("amaravati");
  const [weatherData, setWeatherData] = useState(null);
  const [marketData, setMarketData] = useState([]);
  const [supportTickets, setSupportTickets] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadLocations() {
      try {
        const response = await getSupportedLocations();
        setLocations(response.locations || []);
      } catch (loadError) {
        setError(loadError.response?.data?.error || "Unable to load supported locations.");
      }
    }

    loadLocations();
  }, []);

  useEffect(() => {
    async function loadDashboardData() {
      const selectedLocationProfile = locations.find(
        (location) => location.name.toLowerCase() === selectedLocation
      );

      try {
        setIsLoading(true);
        setError("");
        const [weatherResponse, marketResponse, supportResponse] = await Promise.all([
          selectedLocationProfile
            ? getWeatherByCity(selectedLocationProfile.name)
            : Promise.resolve(null),
          selectedLocationProfile
            ? getMarketPrices({ state: selectedLocationProfile.state })
            : Promise.resolve({ rows: [] }),
          getPlatformDashboard(selectedLocation),
        ]);

        setWeatherData(weatherResponse);
        setMarketData(marketResponse?.rows || []);
        setSupportTickets(supportResponse?.support_tickets || []);
      } catch (loadError) {
        setError(loadError.response?.data?.error || "Unable to load dashboard data right now.");
      } finally {
        setIsLoading(false);
      }
    }

    if (locations.length) {
      loadDashboardData();
    }
  }, [locations, selectedLocation]);

  const dashboardStats = useMemo(() => [
    {
      label: "Supported Locations",
      value: `${locations.length || 0}`,
      hint: "Locations available for weather, prices, and support updates.",
    },
    {
      label: "Smart Tools",
      value: "2 Live",
      hint: "Crop planning and plant health support are ready to use.",
    },
    {
      label: "Coverage",
      value: weatherData || marketData.length ? "Field to Market" : "Loading",
      hint: "Weather, prices, farmer support, and planning in one place.",
    },
  ], [locations.length, marketData.length, weatherData]);

  const weatherWidgets = useMemo(() => {
    if (!weatherData?.current) {
      return [];
    }

    return [
      { label: "Rainfall", value: `${weatherData.current.rainfall} mm`, tone: "emerald" },
      { label: "Humidity", value: `${weatherData.current.humidity}%`, tone: "blue" },
      { label: "Temperature", value: `${weatherData.current.temperature} deg C`, tone: "amber" },
      { label: "Wind", value: `${weatherData.current.windSpeed} km/h`, tone: "rose" },
    ];
  }, [weatherData]);

  const marketRows = useMemo(() => {
    if (!marketData.length) {
      return [];
    }

    return marketData.slice(0, 8).map((row) => ({
      crop: row.crop,
      market: row.market,
      price: `Rs ${row.price.toLocaleString("en-IN")}/qtl`,
      change: row.change,
      trend: row.trend,
    }));
  }, [marketData]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Overview"
        title="Agriculture operations dashboard"
        description="A single place to follow weather, market prices, field support, and crop planning."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
              <span className="font-medium text-slate-700">Location</span>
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
            <Link
              to="/app/crop-recommendation"
              className="rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
            >
              Open Crop Tool
            </Link>
            <Link
              to="/app/disease-detection"
              className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
            >
              Open Disease Check
            </Link>
          </div>
        }
      />

      <OptionalLoginPrompt
        title="Login to save your farming workspace"
        description="Guest access keeps every main tool open. Sign in when you want account-based features like personalized history, saved preferences, and a secure profile."
      />

      <div className="grid gap-5 xl:grid-cols-3">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <SectionCard
          title="Priority tools"
          description="Start with the tools that help most with field planning and crop care."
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
                  Open tool
                </Link>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Weather signal panel"
          description={
            weatherData
              ? `Current field conditions for ${weatherData.locationName}, ${weatherData.state}.`
              : "Loading current field conditions."
          }
        >
          {isLoading ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
              Loading weather details...
            </div>
          ) : !weatherWidgets.length ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
              Weather details will appear here once the selected location is available.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {weatherWidgets.map((widget) => (
                <div key={widget.label} className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                  <StatusBadge tone={widget.tone}>{widget.label}</StatusBadge>
                  <p className="mt-4 text-2xl font-semibold text-slate-950">{widget.value}</p>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      <SectionCard
        title="Market price snapshot"
        description="A quick look at local market prices and farmer support updates for the selected location."
      >
        {error ? (
          <div className="rounded-3xl bg-rose-50 p-5 text-sm leading-7 text-rose-700">{error}</div>
        ) : null}

        <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
          <div className="overflow-hidden rounded-3xl border border-slate-100">
            <div className="grid grid-cols-4 bg-slate-950 px-6 py-4 text-sm font-semibold text-white">
              <span>Crop</span>
              <span>Market</span>
              <span>Price</span>
              <span>Change</span>
            </div>
            {marketRows.length ? (
              marketRows.map((row) => (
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
              ))
            ) : (
              <div className="border-t border-slate-100 bg-white px-6 py-6 text-sm text-slate-500">
                Market prices will appear here once the selected location has fresh updates.
              </div>
            )}
          </div>

          <div className="space-y-4">
            {supportTickets.length ? (
              supportTickets.map((ticket) => (
                <div key={ticket} className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                  <StatusBadge tone="emerald">Farmer Support</StatusBadge>
                  <p className="mt-4 text-sm leading-7 text-slate-600">{ticket}</p>
                </div>
              ))
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">
                Local farming guidance and support updates will appear here for the selected location.
              </div>
            )}
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
