const cityCoordinates = {
  Amaravati: { state: "Andhra Pradesh", latitude: 16.5062, longitude: 80.648 },
  Vijayawada: { state: "Andhra Pradesh", latitude: 16.5062, longitude: 80.648 },
  Visakhapatnam: { state: "Andhra Pradesh", latitude: 17.6868, longitude: 83.2185 },
  Rajahmundry: { state: "Andhra Pradesh", latitude: 17.0005, longitude: 81.804 },
  Kadapa: { state: "Andhra Pradesh", latitude: 14.4673, longitude: 78.8242 },
  Tirupati: { state: "Andhra Pradesh", latitude: 13.6288, longitude: 79.4192 },
  Hyderabad: { state: "Telangana", latitude: 17.385, longitude: 78.4867 },
  Chennai: { state: "Tamil Nadu", latitude: 13.0827, longitude: 80.2707 },
  Vellore: { state: "Tamil Nadu", latitude: 12.9165, longitude: 79.1325 },
  Bengaluru: { state: "Karnataka", latitude: 12.9716, longitude: 77.5946 },
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function resolveLocationName(latitude, longitude) {
  let bestMatch = { name: "Current Field Location", state: "India" };
  let bestDistance = Number.POSITIVE_INFINITY;

  Object.entries(cityCoordinates).forEach(([name, city]) => {
    const distance = Math.abs(city.latitude - latitude) + Math.abs(city.longitude - longitude);
    if (distance < bestDistance) {
      bestMatch = { name, state: city.state };
      bestDistance = distance;
    }
  });

  return bestMatch;
}

function buildForecast(baseTemperature, baseHumidity, baseRainfall, baseWind) {
  const dayLabels = ["Today", "Tomorrow", "Day 3", "Day 4", "Day 5"];

  return dayLabels.map((day, index) => {
    const modifier = index - 2;
    const temperature = clamp(baseTemperature + modifier, 22, 40);
    const humidity = clamp(baseHumidity + modifier * 2, 40, 96);
    const rainfall = clamp(baseRainfall + modifier * 3, 0, 45);
    const windSpeed = clamp(baseWind + modifier, 4, 28);

    return {
      day,
      temperature,
      humidity,
      rainfall,
      windSpeed,
    };
  });
}

function buildWeatherPayload(latitude, longitude, locationName) {
  const temperature = clamp(Math.round(30 + ((latitude % 3) - 1.5) * 3), 22, 39);
  const humidity = clamp(Math.round(68 + ((longitude % 5) - 2) * 6), 45, 92);
  const rainfall = clamp(Math.round(Math.abs(latitude * longitude) % 28), 0, 28);
  const windSpeed = clamp(Math.round(8 + Math.abs(longitude) % 16), 5, 24);

  return {
    locationName: locationName.name,
    state: locationName.state,
    latitude,
    longitude,
    current: {
      temperature,
      humidity,
      rainfall,
      windSpeed,
    },
    forecast: buildForecast(temperature, humidity, rainfall, windSpeed),
    updatedAt: new Date().toISOString(),
  };
}

function withDelay(payload) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(payload), 650);
  });
}

export async function getWeatherByCoordinates(latitude, longitude) {
  const locationName = resolveLocationName(latitude, longitude);
  return withDelay(buildWeatherPayload(latitude, longitude, locationName));
}

export async function getWeatherByCity(cityName) {
  const normalizedCity = Object.keys(cityCoordinates).find(
    (city) => city.toLowerCase() === cityName.trim().toLowerCase()
  );

  if (!normalizedCity) {
    throw new Error("City not found in the current weather demo service.");
  }

  const city = cityCoordinates[normalizedCity];
  return withDelay(
    buildWeatherPayload(city.latitude, city.longitude, {
      name: normalizedCity,
      state: city.state,
    })
  );
}

export function getSupportedCities() {
  return Object.keys(cityCoordinates);
}
