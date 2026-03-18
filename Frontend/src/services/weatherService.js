import api from "../api/api";

const WEATHER_API_URL = "/weather";

export async function getWeatherByCoordinates(latitude, longitude) {
  console.log("[weatherService] Fetching weather by coordinates", {
    url: WEATHER_API_URL,
    latitude,
    longitude,
  });

  try {
    const response = await api.get(WEATHER_API_URL, {
      params: { lat: latitude, lon: longitude },
      timeout: 10000,
    });
    console.log("[weatherService] Weather by coordinates response", response.data);
    return response.data;
  } catch (error) {
    console.error("[weatherService] Weather by coordinates failed", error);
    throw error;
  }
}

export async function getWeatherByCity(cityName) {
  console.log("[weatherService] Fetching weather by city", {
    url: WEATHER_API_URL,
    city: cityName,
  });

  try {
    const response = await api.get(WEATHER_API_URL, {
      params: { city: cityName },
      timeout: 10000,
    });
    console.log("[weatherService] Weather by city response", response.data);
    return response.data;
  } catch (error) {
    console.error("[weatherService] Weather by city failed", error);
    throw error;
  }
}
