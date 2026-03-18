import { useEffect, useRef, useState } from "react";
import { connectMarketPriceStream, getMarketPrices } from "../services/marketService";

const DEFAULT_REFRESH_INTERVAL = 8000;
const RETRY_INTERVAL_MS = 3000;
const MAX_RETRY_ATTEMPTS = 3;
const HIGHLIGHT_DURATION_MS = 2200;

function getChangedRows(previousRows, nextRows) {
  const previousById = new Map(previousRows.map((row) => [row.id, row]));
  const changedIds = [];
  const changeDirections = {};

  nextRows.forEach((row) => {
    const previous = previousById.get(row.id);
    if (!previous) {
      changedIds.push(row.id);
      changeDirections[row.id] = "neutral";
      return;
    }

    if (previous.price !== row.price || previous.changePercent !== row.changePercent) {
      changedIds.push(row.id);

      if (row.price > previous.price) {
        changeDirections[row.id] = "up";
      } else if (row.price < previous.price) {
        changeDirections[row.id] = "down";
      } else {
        changeDirections[row.id] = "neutral";
      }
    }
  });

  return { changedIds, changeDirections };
}

function areRowsEquivalent(previous, next) {
  return (
    previous.id === next.id &&
    previous.crop === next.crop &&
    previous.state === next.state &&
    previous.district === next.district &&
    previous.market === next.market &&
    previous.price === next.price &&
    previous.unit === next.unit &&
    previous.date === next.date &&
    previous.changePercent === next.changePercent &&
    previous.change === next.change &&
    previous.trend === next.trend
  );
}

export function useMarketData({
  refreshInterval = DEFAULT_REFRESH_INTERVAL,
  transport = "polling",
  enableWebSocket = false,
} = {}) {
  const [rows, setRows] = useState([]);
  const [lastUpdated, setLastUpdated] = useState("");
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [changedRowIds, setChangedRowIds] = useState([]);
  const [changeDirections, setChangeDirections] = useState({});
  const [transportMode, setTransportMode] = useState(transport);

  const intervalRef = useRef(null);
  const retryTimeoutRef = useRef(null);
  const clearHighlightTimerRef = useRef(null);
  const socketRef = useRef(null);
  const rowsRef = useRef([]);
  const retryCountRef = useRef(0);

  const applyPayload = (payload) => {
    const incomingRows = payload.rows || [];
    const hadPreviousRows = rowsRef.current.length > 0;
    const { changedIds, changeDirections: nextDirections } = hadPreviousRows
      ? getChangedRows(rowsRef.current, incomingRows)
      : { changedIds: [], changeDirections: {} };
    const previousById = new Map(rowsRef.current.map((row) => [row.id, row]));
    const nextRows = incomingRows.map((row) => {
      const previous = previousById.get(row.id);
      if (previous && areRowsEquivalent(previous, row)) {
        return previous;
      }
      return row;
    });

    rowsRef.current = nextRows;
    setRows(nextRows);
    setLastUpdated(payload.lastUpdated || "");
    setChangedRowIds(changedIds);
    setChangeDirections(nextDirections);
    setStatus(payload.stale ? "stale" : "ready");
    setError(payload.error || "");

    if (clearHighlightTimerRef.current) {
      clearTimeout(clearHighlightTimerRef.current);
    }

    clearHighlightTimerRef.current = setTimeout(() => {
      setChangedRowIds([]);
      setChangeDirections({});
    }, HIGHLIGHT_DURATION_MS);
  };

  const fetchLatest = async ({ silent = false } = {}) => {
    try {
      if (!silent || !rowsRef.current.length) {
        setStatus(rowsRef.current.length ? "refreshing" : "loading");
      }
      setIsRefreshing(true);
      const payload = await getMarketPrices();
      console.debug("[useMarketData] Applying market payload", {
        rowCount: payload?.rows?.length ?? 0,
        lastUpdated: payload?.lastUpdated ?? "",
        stale: payload?.stale ?? false,
      });
      applyPayload(payload);
      retryCountRef.current = 0;

      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
        retryTimeoutRef.current = null;
      }
    } catch (fetchError) {
      const actualError =
        fetchError.response?.data?.error ||
        (fetchError.code === "ECONNABORTED"
          ? "The market data request timed out."
          : fetchError.message) ||
        "Unable to fetch live market prices.";

      console.error("[useMarketData] Market fetch failed", fetchError);
      console.error("[useMarketData] Market fetch failed details", {
        message: fetchError.message,
        code: fetchError.code,
        status: fetchError.response?.status,
        data: fetchError.response?.data,
      });

      retryCountRef.current += 1;
      const shouldRetryImmediately = retryCountRef.current <= MAX_RETRY_ATTEMPTS;

      setError(
        rowsRef.current.length
          ? actualError
          : shouldRetryImmediately
            ? "Unable to connect to the market data service right now. Retrying automatically."
            : "Unable to connect to the market data service right now. Please use the retry button or wait for the next polling cycle."
      );
      setStatus(rowsRef.current.length ? "stale" : "error");

      if (shouldRetryImmediately && !retryTimeoutRef.current) {
        retryTimeoutRef.current = setTimeout(() => {
          retryTimeoutRef.current = null;
          fetchLatest({ silent: true });
        }, RETRY_INTERVAL_MS);
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLatest();

    if (enableWebSocket && transport === "websocket") {
      try {
        socketRef.current = connectMarketPriceStream({
          onOpen: () => setTransportMode("websocket"),
          onMessage: (payload) => {
            applyPayload(payload);
          },
          onError: () => {
            setTransportMode("polling");
            fetchLatest({ silent: true });
          },
          onClose: () => {
            setTransportMode("polling");
          },
        });
      } catch {
        setTransportMode("polling");
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
      if (clearHighlightTimerRef.current) {
        clearTimeout(clearHighlightTimerRef.current);
      }
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [enableWebSocket, transport]);

  return {
    rows,
    lastUpdated,
    status,
    error,
    isRefreshing,
    changedRowIds,
    changeDirections,
    transportMode,
    refreshNow: () => {
      retryCountRef.current = 0;
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
        retryTimeoutRef.current = null;
      }
      fetchLatest({ silent: true });
    },
  };
}
