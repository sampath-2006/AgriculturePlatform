import api from "../api/api";

const MARKET_PRICES_URL = "/market/prices";

export async function getMarketPrices(params = {}) {
  try {
    console.log("[marketService] Fetching market prices", {
      url: MARKET_PRICES_URL,
      params,
    });

    const response = await api.get(MARKET_PRICES_URL, {
      params,
      timeout: 10000,
    });

    console.log("[marketService] Market prices response received", {
      status: response.status,
      rowCount: response.data?.rows?.length ?? 0,
      lastUpdated: response.data?.lastUpdated ?? "",
      stale: response.data?.stale ?? false,
      source: response.data?.source ?? null,
      sampleRow: response.data?.rows?.[0] ?? null,
    });

    return response.data;
  } catch (error) {
    console.error("[marketService] Failed to fetch market prices", error);
    console.error("[marketService] Failed to fetch market prices details", {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      data: error.response?.data,
      url: MARKET_PRICES_URL,
      params,
    });
    throw error;
  }
}

export function connectMarketPriceStream({ onOpen, onMessage, onError, onClose } = {}) {
  const socketUrl = "ws://127.0.0.1:5000/api/market/prices/stream";
  const socket = new WebSocket(socketUrl);

  if (onOpen) {
    socket.addEventListener("open", onOpen);
  }

  if (onMessage) {
    socket.addEventListener("message", (event) => {
      try {
        onMessage(JSON.parse(event.data));
      } catch (parseError) {
        if (onError) {
          onError(parseError);
        }
      }
    });
  }

  if (onError) {
    socket.addEventListener("error", onError);
  }

  if (onClose) {
    socket.addEventListener("close", onClose);
  }

  return socket;
}
