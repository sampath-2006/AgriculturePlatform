import { memo, useEffect, useMemo, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import StatCard from "../components/common/StatCard";
import StatusBadge from "../components/common/StatusBadge";
import TrendBadge from "../components/market/TrendBadge";
import { useMarketData } from "../hooks/useMarketData";

function formatPrice(value, unit) {
  return `Rs ${value.toLocaleString("en-IN")} ${unit.replace("Rs/", "/")}`;
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function formatRelativeTime(date, now) {
  if (!date) {
    return "waiting for first update";
  }

  const diffSeconds = Math.max(0, Math.round((now - new Date(date).getTime()) / 1000));

  if (diffSeconds < 5) {
    return "just now";
  }
  if (diffSeconds < 60) {
    return `${diffSeconds}s ago`;
  }

  const diffMinutes = Math.round(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }

  const diffHours = Math.round(diffMinutes / 60);
  return `${diffHours}h ago`;
}

const SummaryCard = memo(function SummaryCard({ label, value, hint }) {
  return <StatCard label={label} value={value} hint={hint} />;
});

const MarketRow = memo(function MarketRow({ row, isUpdated, direction }) {
  const rowTone = isUpdated
    ? "bg-emerald-50/80 ring-1 ring-emerald-200"
    : "bg-white hover:bg-emerald-50/50";
  const priceTone =
    direction === "up"
      ? "text-emerald-700"
      : direction === "down"
        ? "text-rose-700"
        : "text-slate-950";

  return (
    <div
      className={`grid gap-3 px-6 py-5 text-sm text-slate-700 transition-all duration-700 md:grid-cols-[1.1fr_1fr_1.3fr_0.9fr_0.9fr_0.8fr_0.8fr] md:items-center ${rowTone}`}
    >
      <div>
        <p className="font-semibold text-slate-950">{row.crop}</p>
        <p className="text-xs text-slate-500 md:hidden">{row.state}</p>
      </div>
      <span className="hidden md:block">{row.state}</span>
      <div>
        <p className="font-medium text-slate-800">{row.market}</p>
        <p className="text-xs text-slate-500">{row.district}</p>
      </div>
      <span>{formatDate(row.date)}</span>
      <div className="flex flex-col">
        <span className={`text-base font-semibold transition-all duration-700 ${priceTone} ${isUpdated ? "scale-[1.03]" : "scale-100"}`}>
          {formatPrice(row.price, row.unit)}
        </span>
        {isUpdated ? <span className="text-xs text-emerald-600">Updated now</span> : null}
      </div>
      <span className={row.changePercent >= 0 ? "text-emerald-600" : "text-rose-600"}>
        {row.changePercent >= 0 ? "+" : ""}
        {row.changePercent.toFixed(1)}%
      </span>
      <div>
        <TrendBadge changePercent={row.changePercent} />
      </div>
    </div>
  );
});

export default function MarketPricesPage() {
  const {
    rows,
    lastUpdated,
    status,
    error,
    isRefreshing,
    changedRowIds,
    changeDirections,
    transportMode,
    refreshNow,
  } = useMarketData({
    refreshInterval: 8000,
    transport: "polling",
    enableWebSocket: false,
  });

  const [selectedState, setSelectedState] = useState("All States");
  const [selectedMarket, setSelectedMarket] = useState("All Markets");
  const [selectedCrop, setSelectedCrop] = useState("All Crops");
  const [selectedDate, setSelectedDate] = useState("");
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const states = useMemo(
    () => ["All States", ...new Set(rows.map((row) => row.state))],
    [rows]
  );

  const marketOptions = useMemo(() => {
    const filteredByState =
      selectedState === "All States"
        ? rows
        : rows.filter((row) => row.state === selectedState);

    return [
      "All Markets",
      ...new Set(filteredByState.map((row) => `${row.market} (${row.district})`)),
    ];
  }, [rows, selectedState]);

  const cropOptions = useMemo(
    () => ["All Crops", ...new Set(rows.map((row) => row.crop))],
    [rows]
  );

  const featuredCrops = useMemo(
    () => [...new Set(rows.map((row) => row.crop))].slice(0, 5),
    [rows]
  );

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const marketLabel = `${row.market} (${row.district})`;
      const matchesState = selectedState === "All States" || row.state === selectedState;
      const matchesMarket = selectedMarket === "All Markets" || marketLabel === selectedMarket;
      const matchesCrop = selectedCrop === "All Crops" || row.crop === selectedCrop;
      const matchesDate = !selectedDate || row.date === selectedDate;

      return matchesState && matchesMarket && matchesCrop && matchesDate;
    });
  }, [rows, selectedCrop, selectedDate, selectedMarket, selectedState]);

  const averagePrice = filteredRows.length
    ? Math.round(filteredRows.reduce((sum, row) => sum + row.price, 0) / filteredRows.length)
    : 0;

  const averageTrend = filteredRows.length
    ? filteredRows.reduce((sum, row) => sum + row.changePercent, 0) / filteredRows.length
    : 0;

  const trendLabel =
    averageTrend > 0.5 ? "Rising" : averageTrend < -0.5 ? "Falling" : "Stable";

  const topMarkets = useMemo(
    () => [...rows].sort((a, b) => b.price - a.price).slice(0, 4),
    [rows]
  );

  const changedSet = useMemo(() => new Set(changedRowIds), [changedRowIds]);

  const resetFilters = () => {
    setSelectedState("All States");
    setSelectedMarket("All Markets");
    setSelectedCrop("All Crops");
    setSelectedDate("");
  };

  const lastUpdatedLabel = formatRelativeTime(lastUpdated, now);
  const hasRows = rows.length > 0;
  const showInitialLoading = status === "loading" && !hasRows;
  const showConnectionError = status === "error" && !hasRows;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Market Watch"
        title="Market price tracking"
        description="Track mandi prices, compare markets, and refresh the view whenever you want the latest rates."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 shadow-sm">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-semibold">Fresh Market Data</span>
              <span className="text-emerald-700/80">Ready to refresh</span>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
              Last updated: <span className="font-semibold text-slate-950">{lastUpdatedLabel}</span>
            </div>
            <button
              type="button"
              onClick={refreshNow}
              disabled={isRefreshing}
              className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isRefreshing ? "Refreshing..." : "Refresh now"}
            </button>
          </div>
        }
      />

      {error ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-800">
          {hasRows
            ? `${error} The most recent price list is still shown below.`
            : "We could not load market prices right now. Please try again."}
        </div>
      ) : null}

      <SectionCard
        title="Filter market data"
        description="Choose a state, market, crop, and date to focus on the prices that matter to you."
      >
        <div className="grid gap-4 xl:grid-cols-[1fr_1fr_1fr_1fr_auto]">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-700">State</span>
            <select
              value={selectedState}
              onChange={(event) => {
                setSelectedState(event.target.value);
                setSelectedMarket("All Markets");
              }}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
            >
              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-700">District / Market</span>
            <select
              value={selectedMarket}
              onChange={(event) => setSelectedMarket(event.target.value)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
            >
              {marketOptions.map((market) => (
                <option key={market} value={market}>
                  {market}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-700">Crop</span>
            <select
              value={selectedCrop}
              onChange={(event) => setSelectedCrop(event.target.value)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
            >
              {cropOptions.map((crop) => (
                <option key={crop} value={crop}>
                  {crop}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-700">Date</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
            />
          </label>

          <button
            type="button"
            onClick={resetFilters}
            className="self-end rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
          >
            Reset Filters
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {featuredCrops.map((crop) => {
            const isActive = selectedCrop === crop;
            return (
              <button
                key={crop}
                type="button"
                onClick={() => setSelectedCrop(crop)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                    : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                }`}
              >
                {crop}
              </button>
            );
          })}
        </div>
      </SectionCard>

      <div className="grid gap-5 xl:grid-cols-4">
        <SummaryCard
          label="Selected Crop"
          value={selectedCrop === "All Crops" ? "All Crops" : selectedCrop}
          hint="Your current crop selection."
        />
        <SummaryCard
          label="Selected Market"
          value={selectedMarket === "All Markets" ? "All Markets" : selectedMarket}
          hint="Your current market selection."
        />
        <SummaryCard
          label="Average Price"
          value={filteredRows.length ? `Rs ${averagePrice.toLocaleString("en-IN")}/qtl` : "No Data"}
          hint="Average price based on the prices shown below."
        />
        <SummaryCard
          label="Price Trend"
          value={trendLabel}
          hint={`${averageTrend >= 0 ? "+" : ""}${averageTrend.toFixed(1)}% average movement`}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_0.8fr]">
        <SectionCard
          title="Market watchlist"
          description="Use the refresh button to fetch the latest market rows and highlight updated prices without reloading the page."
        >
          {showInitialLoading ? (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
              <p className="text-lg font-semibold text-slate-900">Loading live market feed</p>
              <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">
                Fetching the latest mandi prices.
              </p>
            </div>
          ) : showConnectionError ? (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-amber-200 bg-amber-50 px-6 text-center">
              <p className="text-lg font-semibold text-amber-900">Market prices are unavailable</p>
              <p className="mt-3 max-w-md text-sm leading-7 text-amber-800">
                We could not load market prices right now. Please try again.
              </p>
              <button
                type="button"
                onClick={refreshNow}
                className="mt-6 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
              >
                Try again now
              </button>
            </div>
          ) : filteredRows.length ? (
            <div className="overflow-hidden rounded-3xl border border-slate-100">
              <div className="hidden grid-cols-[1.1fr_1fr_1.3fr_0.9fr_0.9fr_0.8fr_0.8fr] bg-slate-950 px-6 py-4 text-sm font-semibold text-white md:grid">
                <span>Crop</span>
                <span>State</span>
                <span>Market</span>
                <span>Date</span>
                <span>Price</span>
                <span>Change</span>
                <span>Trend</span>
              </div>

              <div className="divide-y divide-slate-100">
                {filteredRows.map((row) => (
                  <MarketRow
                    key={row.id}
                    row={row}
                    isUpdated={changedSet.has(row.id)}
                    direction={changeDirections[row.id]}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
              <p className="text-lg font-semibold text-slate-900">No market rows match these filters</p>
              <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">
                Try changing the state, market, crop, or date filters. You can also use the reset
                button to return to the full live market dataset.
              </p>
            </div>
          )}
        </SectionCard>

        <div className="space-y-6">
          <SectionCard
            title="Top markets today"
            description="Markets with the highest prices in the current view."
          >
            <div className="space-y-4">
              {topMarkets.map((row, index) => (
                <div
                  key={row.id}
                  className={`rounded-3xl border border-slate-100 p-4 transition-all duration-700 ${
                    changedSet.has(row.id) ? "bg-emerald-50 ring-1 ring-emerald-200" : "bg-slate-50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600">
                        #{index + 1} Today
                      </p>
                      <p className="mt-2 text-lg font-semibold text-slate-950">{row.market}</p>
                      <p className="mt-1 text-sm text-slate-500">{`${row.crop} - ${row.state}`}</p>
                    </div>
                    <TrendBadge changePercent={row.changePercent} />
                  </div>
                  <p
                    className={`mt-4 text-xl font-semibold transition-all duration-700 ${
                      changeDirections[row.id] === "up"
                        ? "text-emerald-700"
                        : changeDirections[row.id] === "down"
                          ? "text-rose-700"
                          : "text-slate-950"
                    }`}
                  >
                    {formatPrice(row.price, row.unit)}
                  </p>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            title="Price tips"
            description="Simple ways to read the market view."
          >
            <div className="space-y-4 text-sm leading-7 text-slate-600">
              <p>
                Refresh the page whenever you want to check the latest available mandi prices.
              </p>
              <p>
                Compare markets side by side to see where prices are stronger for the same crop.
              </p>
              <div className="flex flex-wrap gap-3">
                <StatusBadge tone="emerald">Refresh when needed</StatusBadge>
                <StatusBadge tone="blue">Updated market view</StatusBadge>
                {isRefreshing ? <StatusBadge tone="amber">Refreshing prices</StatusBadge> : null}
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
