import { useMemo, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import StatCard from "../components/common/StatCard";
import TrendBadge from "../components/market/TrendBadge";
import {
  commonMarketCrops,
  latestMarketUpdate,
  marketPriceRows,
} from "../data/marketData";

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

function SummaryCard({ label, value, hint }) {
  return <StatCard label={label} value={value} hint={hint} />;
}

export default function MarketPricesPage() {
  const [selectedState, setSelectedState] = useState("All States");
  const [selectedMarket, setSelectedMarket] = useState("All Markets");
  const [selectedCrop, setSelectedCrop] = useState("All Crops");
  const [selectedDate, setSelectedDate] = useState("");

  const states = useMemo(
    () => ["All States", ...new Set(marketPriceRows.map((row) => row.state))],
    []
  );

  const marketOptions = useMemo(() => {
    const filteredByState =
      selectedState === "All States"
        ? marketPriceRows
        : marketPriceRows.filter((row) => row.state === selectedState);

    return [
      "All Markets",
      ...new Set(filteredByState.map((row) => `${row.market} (${row.district})`)),
    ];
  }, [selectedState]);

  const cropOptions = useMemo(
    () => ["All Crops", ...new Set(marketPriceRows.map((row) => row.crop))],
    []
  );

  const filteredRows = useMemo(() => {
    return marketPriceRows.filter((row) => {
      const marketLabel = `${row.market} (${row.district})`;

      const matchesState =
        selectedState === "All States" || row.state === selectedState;
      const matchesMarket =
        selectedMarket === "All Markets" || marketLabel === selectedMarket;
      const matchesCrop =
        selectedCrop === "All Crops" || row.crop === selectedCrop;
      const matchesDate = !selectedDate || row.date === selectedDate;

      return matchesState && matchesMarket && matchesCrop && matchesDate;
    });
  }, [selectedCrop, selectedDate, selectedMarket, selectedState]);

  const averagePrice = filteredRows.length
    ? Math.round(filteredRows.reduce((sum, row) => sum + row.price, 0) / filteredRows.length)
    : 0;

  const averageTrend = filteredRows.length
    ? filteredRows.reduce((sum, row) => sum + row.changePercent, 0) / filteredRows.length
    : 0;

  const trendLabel =
    averageTrend > 0.5 ? "Rising" : averageTrend < -0.5 ? "Falling" : "Stable";

  const topMarkets = useMemo(
    () =>
      [...marketPriceRows]
        .sort((a, b) => b.price - a.price)
        .slice(0, 4),
    []
  );

  const resetFilters = () => {
    setSelectedState("All States");
    setSelectedMarket("All Markets");
    setSelectedCrop("All Crops");
    setSelectedDate("");
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Market Intelligence"
        title="Market price tracking"
        description="Track mandi prices with a cleaner agri-market intelligence workflow. Filter by location, crop, and date to understand price movement faster."
        actions={
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
            Latest updated at: <span className="font-semibold text-slate-950">{latestMarketUpdate}</span>
          </div>
        }
      />

      <SectionCard
        title="Filter market data"
        description="Select the state, market, crop, and date to narrow the mandi price rows."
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
          {commonMarketCrops.map((crop) => {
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
          hint="Current commodity filter for the market intelligence table."
        />
        <SummaryCard
          label="Selected Market"
          value={selectedMarket === "All Markets" ? "All Markets" : selectedMarket}
          hint="Market or district selection influencing the visible rows."
        />
        <SummaryCard
          label="Average Price"
          value={filteredRows.length ? `Rs ${averagePrice.toLocaleString("en-IN")}/qtl` : "No Data"}
          hint="Average price derived dynamically from the filtered rows."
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
          description="Filtered mandi rows with crop, state, market, date, price, and trend movement."
        >
          {filteredRows.length ? (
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
                  <div
                    key={`${row.crop}-${row.market}-${row.date}`}
                    className="grid gap-3 bg-white px-6 py-5 text-sm text-slate-700 transition hover:bg-emerald-50/50 md:grid-cols-[1.1fr_1fr_1.3fr_0.9fr_0.9fr_0.8fr_0.8fr] md:items-center"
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
                    <span className="font-semibold text-slate-950">{formatPrice(row.price, row.unit)}</span>
                    <span className={row.changePercent >= 0 ? "text-emerald-600" : "text-rose-600"}>
                      {row.changePercent >= 0 ? "+" : ""}
                      {row.changePercent.toFixed(1)}%
                    </span>
                    <div>
                      <TrendBadge changePercent={row.changePercent} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
              <p className="text-lg font-semibold text-slate-900">No market rows match these filters</p>
              <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">
                Try changing the state, market, crop, or date filters. You can also use the reset
                button to return to the full mandi dataset.
              </p>
            </div>
          )}
        </SectionCard>

        <div className="space-y-6">
          <SectionCard
            title="Top markets today"
            description="Highest-value mandi entries from the current mock intelligence dataset."
          >
            <div className="space-y-4">
              {topMarkets.map((row, index) => (
                <div
                  key={`${row.market}-${row.crop}`}
                  className="rounded-3xl border border-slate-100 bg-slate-50 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600">
                        #{index + 1} Today
                      </p>
                      <p className="mt-2 text-lg font-semibold text-slate-950">{row.market}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {row.crop} · {row.state}
                      </p>
                    </div>
                    <TrendBadge changePercent={row.changePercent} />
                  </div>
                  <p className="mt-4 text-xl font-semibold text-slate-950">
                    {formatPrice(row.price, row.unit)}
                  </p>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            title="Filter notes"
            description="Quick interpretation layer for the selected view."
          >
            <div className="space-y-4 text-sm leading-7 text-slate-600">
              <p>
                Use crop chips for faster switching across frequently tracked commodities such as
                Tomato, Paddy, Cotton, Maize, and Onion.
              </p>
              <p>
                The average price and price trend cards above the table update dynamically from the
                filtered market rows.
              </p>
              <p>
                Price unit is clearly shown as <span className="font-semibold text-slate-950">Rs/qtl</span> for all rows.
              </p>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
