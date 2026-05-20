import api from "../api/api";

const MARKET_MAP_URL = "/market/map-prices";

export async function getMarketMapPrices(params = {}) {
  const response = await api.get(MARKET_MAP_URL, {
    params,
    timeout: 25000,
  });

  return response.data;
}
