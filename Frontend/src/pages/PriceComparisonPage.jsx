import { useMemo, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import StatCard from "../components/common/StatCard";
import StatusBadge from "../components/common/StatusBadge";
import MarketComparisonChart from "../components/price-comparison/MarketComparisonChart";
import TimeTrendChart from "../components/price-comparison/TimeTrendChart";
import { usePriceComparison } from "../hooks/usePriceComparison";

function formatCurrency(value) {
  return `Rs ${Number(value || 0).toLocaleString("en-IN")}/qtl`;
}

function formatRelativeTime(value) {
  if (!value) {
    return "waiting for updates";
  }

  const diffSeconds = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 1000));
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

export default function PriceComparisonPage() {
  const [activeTab, setActiveTab] = useState("time");
  const [selectedCrop, setSelectedCrop] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedMarkets, setSelectedMarkets] = useState([]);
  const [timeRange, setTimeRange] = useState("7d");
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");

  const {
    snapshotRows,
    historyPayload,
    status,
    error,
    lastUpdated,
    isRefreshing,
    refreshNow,
  } = usePriceComparison({
    selectedCrop,
    selectedState,
    selectedMarkets,
    timeRange,
    customStartDate,
    customEndDate,
  });

  const crops = useMemo(
    () => historyPayload?.availableCrops || [...new Set(snapshotRows.map((row) => row.crop))],
    [historyPayload?.availableCrops, snapshotRows]
  );
  const states = historyPayload?.availableStates || [...new Set(snapshotRows.map((row) => row.state))];
  const markets = historyPayload?.availableMarkets || [];

  const currentRows = useMemo(() => {
    return snapshotRows.filter((row) => {
      if (selectedCrop && row.crop !== selectedCrop) {
        return false;
      }
      if (selectedState && row.state !== selectedState) {
        return false;
      }
      if (selectedMarkets.length) {
        const label = `${row.market} (${row.district})`;
        return selectedMarkets.includes(label);
      }
      return true;
    });
  }, [selectedCrop, selectedMarkets, selectedState, snapshotRows]);

  const rankedMarkets = useMemo(() => {
    if (historyPayload?.marketComparison?.length) {
      return [...historyPayload.marketComparison]
        .sort((left, right) => left.averagePrice - right.averagePrice);
    }

    return currentRows
      .map((row) => ({
        marketLabel: `${row.market} (${row.district})`,
        market: row.market,
        district: row.district,
        state: row.state,
        averagePrice: row.price,
        sampleCount: 1,
        latestDate: row.date,
      }))
      .sort((left, right) => left.averagePrice - right.averagePrice);
  }, [currentRows, historyPayload?.marketComparison]);

  const snapshotSummary = useMemo(() => {
    if (!currentRows.length) {
      return {
        averagePrice: 0,
        highestPrice: 0,
        lowestPrice: 0,
        percentChange: 0,
      };
    }

    const prices = currentRows.map((row) => row.price);
    const averagePrice = Math.round(prices.reduce((sum, value) => sum + value, 0) / prices.length);
    const highestPrice = Math.max(...prices);
    const lowestPrice = Math.min(...prices);
    const percentChange =
      currentRows.reduce((sum, row) => sum + (row.changePercent || 0), 0) / currentRows.length;

    return {
      averagePrice,
      highestPrice,
      lowestPrice,
      percentChange,
    };
  }, [currentRows]);

  const effectiveSummary = useMemo(() => {
    const historySummary = historyPayload?.summary;
    if (historySummary && historySummary.averagePrice > 0) {
      return historySummary;
    }

    return snapshotSummary;
  }, [historyPayload?.summary, snapshotSummary]);

  const effectiveTimeSeries = useMemo(() => {
    if (historyPayload?.timeSeries?.length) {
      return historyPayload.timeSeries;
    }

    if (!currentRows.length) {
      return [];
    }

    return [{
      date: (lastUpdated || new Date().toISOString()).slice(0, 10),
      price: snapshotSummary.averagePrice,
      sampleCount: currentRows.length,
    }];
  }, [currentRows.length, historyPayload?.timeSeries, lastUpdated, snapshotSummary.averagePrice]);

  const effectiveInsights = useMemo(() => {
    if (historyPayload?.insights?.bestTimeToSell || historyPayload?.insights?.trendSignal) {
      return historyPayload.insights;
    }

    if (!currentRows.length) {
      return {
        bestTimeToSell: "More market updates are needed before a selling window can be suggested.",
        trendSignal: "No clear trend yet",
        actionSuggestion: "Refresh market prices to collect more comparison data.",
        highestPriceMarketToday: "",
      };
    }

    const highestSnapshotRow = [...currentRows].sort((left, right) => right.price - left.price)[0];
    const averageChange =
      currentRows.reduce((sum, row) => sum + (row.changePercent || 0), 0) / currentRows.length;

    return {
      bestTimeToSell: "Today’s live snapshot can help you compare nearby markets before selling.",
      trendSignal:
        averageChange > 0.5
          ? "Price increasing trend detected"
          : averageChange < -0.5
            ? "Price easing trend detected"
            : "Price movement is stable",
      actionSuggestion:
        averageChange > 0.5
          ? "Prices look stronger right now. Selling may be favorable if the crop is ready."
          : averageChange < -0.5
            ? "Prices are softer in the current snapshot. Holding may be better if storage is available."
            : "Prices are fairly steady. Compare multiple markets before deciding.",
      highestPriceMarketToday: highestSnapshotRow
        ? `${highestSnapshotRow.market} (${highestSnapshotRow.district})`
        : "",
    };
  }, [currentRows, historyPayload?.insights]);

  const cheapestMarket = rankedMarkets[0] || null;
  const highestMarket = rankedMarkets[rankedMarkets.length - 1] || null;
  const topExpensive = [...rankedMarkets].slice(-5).reverse();
  const topCheapest = rankedMarkets.slice(0, 5);
  const showLoading = status === "loading" && !historyPayload;
  const showEmptyHistory = !effectiveTimeSeries.length;
  const showEmptyMarkets = !currentRows.length;

  const toggleMarket = (marketLabel) => {
    setSelectedMarkets((current) =>
      current.includes(marketLabel)
        ? current.filter((value) => value !== marketLabel)
        : [...current, marketLabel]
    );
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Price Insights"
        title="Price comparison & insights"
        description="Compare crop prices over time and across markets so you can spot stronger selling windows and better locations."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
              Last updated: <span className="font-semibold text-slate-950">{formatRelativeTime(lastUpdated)}</span>
            </div>
            <button
              type="button"
              onClick={refreshNow}
              disabled={isRefreshing}
              className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isRefreshing ? "Refreshing..." : "Refresh comparison"}
            </button>
          </div>
        }
      />

      <SectionCard
        title="Choose your comparison view"
        description="Switch between trend tracking and market-to-market comparison."
      >
        <div className="inline-flex rounded-full bg-slate-100 p-1">
          {[
            { key: "time", label: "Compare Over Time" },
            { key: "markets", label: "Compare Across Markets" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
                activeTab === tab.key
                  ? "bg-slate-950 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Filter comparison"
        description="Choose a crop, narrow the region if needed, and fine-tune the time window."
      >
        <div className="grid gap-4 xl:grid-cols-[1fr_1fr_1fr_1fr_auto]">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-700">Crop</span>
            <select
              value={selectedCrop}
              onChange={(event) => setSelectedCrop(event.target.value)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
            >
              <option value="">All Crops</option>
              {crops.map((crop) => (
                <option key={crop} value={crop}>
                  {crop}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-700">State</span>
            <select
              value={selectedState}
              onChange={(event) => {
                setSelectedState(event.target.value);
                setSelectedMarkets([]);
              }}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
            >
              <option value="">All States</option>
              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-700">Time range</span>
            <select
              value={timeRange}
              onChange={(event) => setTimeRange(event.target.value)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="6m">Last 6 months</option>
              <option value="custom">Custom range</option>
            </select>
          </label>

          {timeRange === "custom" ? (
            <>
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-slate-700">Start date</span>
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(event) => setCustomStartDate(event.target.value)}
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-slate-700">End date</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(event) => setCustomEndDate(event.target.value)}
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                />
              </label>
            </>
          ) : (
            <div className="xl:col-span-2" />
          )}
        </div>

        <div className="mt-5">
          <p className="text-sm font-medium text-slate-700">Markets to compare</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {markets.slice(0, 16).map((marketLabel) => {
              const isActive = selectedMarkets.includes(marketLabel);
              return (
                <button
                  key={marketLabel}
                  type="button"
                  onClick={() => toggleMarket(marketLabel)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                      : "bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                  }`}
                >
                  {marketLabel}
                </button>
              );
            })}
          </div>
        </div>
      </SectionCard>

      {error ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-800">
          {error}
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-4">
        <StatCard
          label="Average Price"
          value={formatCurrency(effectiveSummary.averagePrice || 0)}
          hint="Average price from the selected history window."
        />
        <StatCard
          label="Highest Price"
          value={formatCurrency(effectiveSummary.highestPrice || 0)}
          hint="Strongest price seen in the selected period."
        />
        <StatCard
          label="Lowest Price"
          value={formatCurrency(effectiveSummary.lowestPrice || 0)}
          hint="Lowest price seen in the selected period."
        />
        <StatCard
          label="Period Change"
          value={`${effectiveSummary.percentChange >= 0 ? "+" : ""}${(effectiveSummary.percentChange || 0).toFixed(1)}%`}
          hint="Movement between the beginning and end of the selected period."
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_0.9fr]">
        <SectionCard
          title={activeTab === "time" ? "Price trend over time" : "Market price comparison"}
          description={
            activeTab === "time"
              ? "Follow how average prices are moving during the selected window."
              : "Compare today’s market prices side by side for the selected crop and region."
          }
        >
          {showLoading ? (
            <div className="flex min-h-80 items-center justify-center rounded-3xl bg-slate-50 text-sm text-slate-500">
              Loading comparison data...
            </div>
          ) : activeTab === "time" ? (
            showEmptyHistory ? (
              <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
                <p className="text-lg font-semibold text-slate-900">History is still building</p>
                <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">
                  Live market snapshots are being collected. Keep refreshing market prices and this view will gain stronger trend history.
                </p>
              </div>
            ) : (
              <TimeTrendChart data={effectiveTimeSeries} />
            )
          ) : showEmptyMarkets ? (
            <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
              <p className="text-lg font-semibold text-slate-900">No market comparison rows yet</p>
              <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">
                Try another crop, state, or market selection to compare current prices.
              </p>
            </div>
          ) : (
            <MarketComparisonChart
              data={currentRows.slice(0, 8).map((row) => ({
                market: row.market,
                averagePrice: row.price,
              }))}
            />
          )}
        </SectionCard>

        <div className="space-y-6">
          <SectionCard
            title="Smart insights"
            description="Quick takeaways from the selected comparison."
          >
            <div className="space-y-4 text-sm leading-7 text-slate-600">
              <div className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">Best time to sell</p>
                <p className="mt-2">{effectiveInsights.bestTimeToSell || "Waiting for more data."}</p>
              </div>
              <div className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">Trend signal</p>
                <p className="mt-2">{effectiveInsights.trendSignal || "No clear trend yet."}</p>
              </div>
              <div className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">Sell or hold</p>
                <p className="mt-2">{effectiveInsights.actionSuggestion || "Keep watching live prices."}</p>
              </div>
              {effectiveInsights.highestPriceMarketToday ? (
                <StatusBadge tone="emerald">
                  Highest price market today: {effectiveInsights.highestPriceMarketToday}
                </StatusBadge>
              ) : null}
            </div>
          </SectionCard>

          <SectionCard
            title="Market ranking"
            description="See where prices are weakest and strongest in the current comparison."
          >
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">Top 5 cheapest</p>
                <div className="mt-3 space-y-3">
                  {topCheapest.map((row, index) => (
                    <div key={`${row.marketLabel}-cheap`} className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600">
                        #{index + 1}
                      </p>
                      <p className="mt-2 text-sm font-semibold text-slate-900">{row.marketLabel}</p>
                      <p className="mt-1 text-sm text-slate-600">{formatCurrency(row.averagePrice)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-900">Top 5 highest</p>
                <div className="mt-3 space-y-3">
                  {topExpensive.map((row, index) => (
                    <div key={`${row.marketLabel}-high`} className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-rose-600">
                        #{index + 1}
                      </p>
                      <p className="mt-2 text-sm font-semibold text-slate-900">{row.marketLabel}</p>
                      <p className="mt-1 text-sm text-slate-600">{formatCurrency(row.averagePrice)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      <SectionCard
        title="Market comparison table"
        description="A detailed view of current prices for the selected crop and markets."
      >
        {currentRows.length ? (
          <div className="overflow-hidden rounded-3xl border border-slate-100">
            <div className="grid grid-cols-5 bg-slate-950 px-6 py-4 text-sm font-semibold text-white">
              <span>Market</span>
              <span>State</span>
              <span>Price</span>
              <span>Trend</span>
              <span>Ranking Note</span>
            </div>
            {currentRows.map((row) => {
              const label = `${row.market} (${row.district})`;
              const rankingNote =
                cheapestMarket?.marketLabel === label
                  ? "Cheapest market"
                  : highestMarket?.marketLabel === label
                    ? "Highest price market"
                    : "In comparison";

              return (
                <div
                  key={row.id}
                  className="grid grid-cols-5 border-t border-slate-100 bg-white px-6 py-4 text-sm text-slate-700"
                >
                  <span>{label}</span>
                  <span>{row.state}</span>
                  <span>{formatCurrency(row.price)}</span>
                  <span className={row.changePercent >= 0 ? "text-emerald-600" : "text-rose-600"}>
                    {row.change}
                  </span>
                  <span>{rankingNote}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
            Current comparison rows will appear here once matching market prices are available.
          </div>
        )}
      </SectionCard>
    </div>
  );
}
