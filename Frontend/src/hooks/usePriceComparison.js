import { useEffect, useMemo, useState } from "react";
import {
  getPriceComparisonHistory,
  getPriceComparisonSnapshot,
} from "../services/priceComparisonService";

const DEFAULT_REFRESH_MS = 120000;

function computeDateRange(range, customStartDate, customEndDate) {
  const today = new Date();
  const endDate = customEndDate || today.toISOString().slice(0, 10);

  if (range === "custom") {
    return {
      startDate: customStartDate || "",
      endDate: customEndDate || "",
    };
  }

  const start = new Date(today);
  if (range === "7d") {
    start.setDate(today.getDate() - 6);
  } else if (range === "30d") {
    start.setDate(today.getDate() - 29);
  } else if (range === "6m") {
    start.setMonth(today.getMonth() - 6);
  }

  return {
    startDate: start.toISOString().slice(0, 10),
    endDate,
  };
}

function getFriendlyError(error) {
  return (
    error.response?.data?.error ||
    error.message ||
    "We could not load price comparisons right now."
  );
}

export function usePriceComparison({
  selectedCrop,
  selectedState,
  selectedMarkets,
  timeRange,
  customStartDate,
  customEndDate,
  autoRefreshMs = DEFAULT_REFRESH_MS,
} = {}) {
  const [snapshotRows, setSnapshotRows] = useState([]);
  const [historyPayload, setHistoryPayload] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async ({ silent = false } = {}) => {
      const { startDate, endDate } = computeDateRange(
        timeRange,
        customStartDate,
        customEndDate
      );

      try {
        if (isMounted) {
          setError("");
          setIsRefreshing(true);
          setStatus((current) =>
            silent && (snapshotRows.length || historyPayload)
              ? "ready"
              : snapshotRows.length || historyPayload
                ? "refreshing"
                : "loading"
          );
        }

        const [snapshotResponse, historyResponse] = await Promise.all([
          getPriceComparisonSnapshot(selectedState ? { state: selectedState } : {}),
          getPriceComparisonHistory({
            crop: selectedCrop || "",
            state: selectedState || "",
            markets: selectedMarkets.join(","),
            startDate,
            endDate,
          }),
        ]);

        if (!isMounted) {
          return;
        }

        setSnapshotRows(snapshotResponse.rows || []);
        setHistoryPayload(historyResponse);
        setLastUpdated(historyResponse.lastUpdated || snapshotResponse.lastUpdated || "");
        setStatus("ready");
      } catch (fetchError) {
        if (!isMounted) {
          return;
        }

        setError(getFriendlyError(fetchError));
        setStatus(snapshotRows.length || historyPayload ? "ready" : "error");
      } finally {
        if (isMounted) {
          setIsRefreshing(false);
        }
      }
    };

    fetchData();
    const timer = setInterval(() => {
      fetchData({ silent: true });
    }, autoRefreshMs);

    return () => {
      isMounted = false;
      clearInterval(timer);
    };
  }, [
    autoRefreshMs,
    customEndDate,
    customStartDate,
    selectedCrop,
    selectedMarkets,
    selectedState,
    timeRange,
  ]);

  return useMemo(
    () => ({
      snapshotRows,
      historyPayload,
      status,
      error,
      lastUpdated,
      isRefreshing,
      refreshNow: async () => {
        const { startDate, endDate } = computeDateRange(
          timeRange,
          customStartDate,
          customEndDate
        );

        try {
          setIsRefreshing(true);
          const [snapshotResponse, historyResponse] = await Promise.all([
            getPriceComparisonSnapshot(selectedState ? { state: selectedState } : {}),
            getPriceComparisonHistory({
              crop: selectedCrop || "",
              state: selectedState || "",
              markets: selectedMarkets.join(","),
              startDate,
              endDate,
            }),
          ]);
          setSnapshotRows(snapshotResponse.rows || []);
          setHistoryPayload(historyResponse);
          setLastUpdated(historyResponse.lastUpdated || snapshotResponse.lastUpdated || "");
          setError("");
          setStatus("ready");
        } catch (fetchError) {
          setError(getFriendlyError(fetchError));
          setStatus(snapshotRows.length || historyPayload ? "ready" : "error");
        } finally {
          setIsRefreshing(false);
        }
      },
    }),
    [
      customEndDate,
      customStartDate,
      error,
      historyPayload,
      isRefreshing,
      lastUpdated,
      selectedCrop,
      selectedMarkets,
      selectedState,
      snapshotRows,
      status,
      timeRange,
    ]
  );
}
