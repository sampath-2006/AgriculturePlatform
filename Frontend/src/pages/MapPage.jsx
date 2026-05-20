import { useEffect, useMemo, useState } from "react";
import MapFilters from "../components/market-map/MapFilters";
import MarketMap from "../components/market-map/MarketMap";
import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import StatCard from "../components/common/StatCard";
import StatusBadge from "../components/common/StatusBadge";
import { getMarketMapPrices } from "../services/mapService";
import { getCurrentPosition } from "../utils/weatherUtils";

function formatPrice(value) {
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

function getFriendlyError(error) {
  const apiError = error?.response?.data?.error;
  if (typeof apiError === "string" && apiError) {
    return apiError;
  }
  if (apiError?.message) {
    return apiError.message;
  }
  if (error?.code === 1) {
    return "Location permission denied. You can still explore the map without your location.";
  }
  return error?.message || "Unable to load the market map right now.";
}

export default function MapPage() {
  const [selectedCrop, setSelectedCrop] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [userLocation, setUserLocation] = useState(null);
  const [mapPayload, setMapPayload] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const loadMarketMap = async ({
    crop = selectedCrop,
    state = selectedState,
    location = userLocation,
    silent = false,
    refresh = false,
  } = {}) => {
    try {
      setError("");
      setIsRefreshing(true);
      setStatus((current) => (silent && mapPayload ? current : mapPayload ? "refreshing" : "loading"));
      const payload = await getMarketMapPrices({
        crop,
        state,
        lat: location?.latitude,
        lon: location?.longitude,
        refresh: refresh ? "1" : undefined,
      });
      setMapPayload(payload);
      setStatus("ready");
    } catch (loadError) {
      setError(getFriendlyError(loadError));
      setStatus(mapPayload ? "ready" : "error");
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadMarketMap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCrop, selectedState]);

  const handleLocate = async () => {
    try {
      setIsLocating(true);
      const position = await getCurrentPosition();
      const location = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      setUserLocation(location);
      await loadMarketMap({ location });
    } catch (locationError) {
      setError(getFriendlyError(locationError));
    } finally {
      setIsLocating(false);
    }
  };

  const resetFilters = async () => {
    setSelectedCrop("");
    setSelectedState("");
    setUserLocation(null);
    try {
      setError("");
      setIsRefreshing(true);
      const payload = await getMarketMapPrices();
      setMapPayload(payload);
      setStatus("ready");
    } catch (loadError) {
      setError(getFriendlyError(loadError));
      setStatus("error");
    } finally {
      setIsRefreshing(false);
    }
  };

  const availableFilters = mapPayload?.availableFilters || { crops: [], states: [] };
  const insights = mapPayload?.insights || {};
  const summary = insights.summary || { marketCount: 0, averagePrice: 0, highestPrice: 0, lowestPrice: 0 };
  const markets = mapPayload?.markets || [];
  const bestMarket = insights.bestMarket || null;
  const nearestMarket = insights.nearestMarket || null;
  const nearestBestMarket = insights.nearestBestMarket || null;
  const showEmpty = status !== "loading" && !markets.length;

  const priceSpread = useMemo(() => {
    if (!summary.highestPrice || !summary.lowestPrice) {
      return 0;
    }
    return summary.highestPrice - summary.lowestPrice;
  }, [summary.highestPrice, summary.lowestPrice]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Market Map"
        title="Map-based market view"
        description="Explore mandi prices on an interactive map, compare selling opportunities, and see which market is strongest near you."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
              Last updated: <span className="font-semibold text-slate-950">{formatRelativeTime(mapPayload?.lastUpdated)}</span>
            </div>
            {mapPayload?.stale ? <StatusBadge tone="amber">Using cached market data</StatusBadge> : <StatusBadge tone="emerald">Live market map</StatusBadge>}
          </div>
        }
      />

      {error ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-800">
          {error}
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-4">
        <StatCard
          label="Mapped Markets"
          value={`${summary.marketCount || 0}`}
          hint="Markets currently shown on the map."
        />
        <StatCard
          label="Best Selling Price"
          value={formatPrice(summary.highestPrice)}
          hint="Highest visible market price right now."
        />
        <StatCard
          label="Average Price"
          value={formatPrice(summary.averagePrice)}
          hint="Average price for the selected filters."
        />
        <StatCard
          label="Price Spread"
          value={formatPrice(priceSpread)}
          hint="Difference between the lowest and highest visible market."
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_0.9fr]">
        <div className="space-y-6">
          <MarketMap
            markets={markets}
            mapCenter={mapPayload?.mapCenter || { latitude: 22.5937, longitude: 78.9629 }}
            userLocation={mapPayload?.userLocation || userLocation}
            highlightMarketId={insights.highlightMarketId}
          />

          {showEmpty ? (
            <SectionCard
              title="No markets found"
              description="Try a broader crop or state filter to bring more mandi points onto the map."
            >
              <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
                No geocoded market points matched the current selection.
              </div>
            </SectionCard>
          ) : null}
        </div>

        <div className="space-y-6">
          <MapFilters
            selectedCrop={selectedCrop}
            selectedState={selectedState}
            cropOptions={availableFilters.crops}
            stateOptions={availableFilters.states}
            onCropChange={setSelectedCrop}
            onStateChange={setSelectedState}
            onReset={resetFilters}
            onLocate={handleLocate}
            onRefresh={() => loadMarketMap({ silent: true, refresh: true })}
            isRefreshing={isRefreshing}
            isLocating={isLocating}
          />

          <SectionCard
            title="Live market insights"
            description="Use the map and these signals together to choose a better selling point."
          >
            <div className="space-y-4">
              <div className="rounded-3xl border border-emerald-100 bg-emerald-50 p-4">
                <p className="text-sm font-semibold text-emerald-900">Best market to sell</p>
                <p className="mt-2 text-lg font-semibold text-slate-950">
                  {bestMarket ? bestMarket.marketName : "No market available"}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {bestMarket ? `${bestMarket.crop} in ${bestMarket.state} at ${formatPrice(bestMarket.price)}` : "Refresh to load stronger selling signals."}
                </p>
              </div>

              <div className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">Nearest market</p>
                <p className="mt-2 text-lg font-semibold text-slate-950">
                  {nearestMarket ? nearestMarket.marketName : "Use Locate Me"}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {nearestMarket ? `${nearestMarket.distanceKm} km away in ${nearestMarket.state}` : "Your location helps the platform calculate nearby mandi options."}
                </p>
              </div>

              <div className="rounded-3xl border border-amber-100 bg-amber-50 p-4">
                <p className="text-sm font-semibold text-amber-900">Nearest strong market</p>
                <p className="mt-2 text-lg font-semibold text-slate-950">
                  {nearestBestMarket ? nearestBestMarket.marketName : "Locate to compare"}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {nearestBestMarket
                    ? `${nearestBestMarket.distanceKm} km away at ${formatPrice(nearestBestMarket.price)}`
                    : "This highlights the closest high-value selling option once your location is available."}
                </p>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Map legend"
            description="Color-coded markers make price strength easy to scan."
          >
            <div className="space-y-3 text-sm text-slate-600">
              <div className="flex items-center gap-3">
                <span className="market-map-marker market-map-marker--high" />
                <span>High price market</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="market-map-marker market-map-marker--average" />
                <span>Average price market</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="market-map-marker market-map-marker--low" />
                <span>Lower price market</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="market-map-marker market-map-marker--high market-map-marker--highlight" />
                <span>Highlighted best opportunity</span>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Top map points"
            description="A quick shortlist from the same backend data shown on the map."
          >
            <div className="space-y-3">
              {markets.slice(0, 5).map((market) => (
                <div key={market.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-950">{market.marketName}</p>
                      <p className="mt-1 text-xs text-slate-500">{market.district}, {market.state}</p>
                    </div>
                    <StatusBadge tone={market.priceBand === "high" ? "emerald" : market.priceBand === "average" ? "amber" : "rose"}>
                      {market.priceBand}
                    </StatusBadge>
                  </div>
                  <p className="mt-3 text-sm text-slate-600">
                    {market.crop} at <span className="font-semibold text-slate-900">{formatPrice(market.price)}</span>
                  </p>
                  {typeof market.distanceKm === "number" ? (
                    <p className="mt-1 text-xs text-slate-500">{market.distanceKm} km from you</p>
                  ) : null}
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
