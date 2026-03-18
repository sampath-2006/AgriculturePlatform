import api from "../api/api";

const MARKET_PRICES_URL = "/market/prices";
const MARKET_HISTORY_URL = "/market/prices/history";

export async function getPriceComparisonSnapshot(params = {}) {
  const response = await api.get(MARKET_PRICES_URL, {
    params,
    timeout: 15000,
  });

  return response.data;
}

export async function getPriceComparisonHistory(params = {}) {
  const response = await api.get(MARKET_HISTORY_URL, {
    params,
    timeout: 20000,
  });

  return response.data;
}
