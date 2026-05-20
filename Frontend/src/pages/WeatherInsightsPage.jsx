import { useEffect, useMemo, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import StatusBadge from "../components/common/StatusBadge";
import ForecastDayCard from "../components/weather/ForecastDayCard";
import WeatherMetricCard from "../components/weather/WeatherMetricCard";
import { getWeatherByCity, getWeatherByCoordinates } from "../services/weatherService";
import { formatWeatherTimestamp, getCurrentPosition } from "../utils/weatherUtils";

function getFriendlyWeatherError(error, fallback) {
  if (error?.code === 1) {
    return "Location permission denied. Use the manual city option below.";
  }

  const apiError = error?.response?.data?.error;
  if (typeof apiError === "string" && apiError) {
    return apiError;
  }

  if (apiError?.message) {
    return apiError.message;
  }

  if (error?.code === "ECONNABORTED") {
    return "The weather request timed out. Please try again.";
  }

  if (error?.message === "Network Error") {
    return "We could not load weather details right now. Please try again in a moment.";
  }

  return fallback;
}

export default function WeatherInsightsPage() {
  const [weatherData, setWeatherData] = useState(null);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [manualCity, setManualCity] = useState("Hyderabad");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [locationStatus, setLocationStatus] = useState("loading");
  const [isUsingCurrentLocation, setIsUsingCurrentLocation] = useState(true);

  const applyWeatherPayload = (payload) => {
    setWeatherData(payload);
    setStatus("ready");
    setErrorMessage("");
  };

  const loadWeatherFromCurrentLocation = async () => {
    try {
      setLocationStatus("loading");
      setStatus(weatherData ? "refreshing" : "loading");
      setErrorMessage("");
      setIsUsingCurrentLocation(true);
      const position = await getCurrentPosition();
      setLocationStatus("success");
      const payload = await getWeatherByCoordinates(
        position.coords.latitude,
        position.coords.longitude
      );
      applyWeatherPayload(payload);
    } catch (error) {
      console.error("[WeatherInsightsPage] Failed to load weather from geolocation", error);
      if (error?.code === 1) {
        setLocationStatus("denied");
      } else {
        setLocationStatus("error");
      }
      setStatus(weatherData ? "ready" : "error");
      setErrorMessage(
        getFriendlyWeatherError(error, "Unable to fetch weather for your current location.")
      );
    }
  };

  const loadWeatherFromCity = async (cityName) => {
    const trimmedCity = cityName.trim();
    if (!trimmedCity) {
      setStatus(weatherData ? "ready" : "error");
      setErrorMessage("Please enter a city name before loading weather.");
      return;
    }

    try {
      setIsRefreshing(true);
      setStatus(weatherData ? "refreshing" : "loading");
      setErrorMessage("");
      setIsUsingCurrentLocation(false);
      const payload = await getWeatherByCity(trimmedCity);
      applyWeatherPayload(payload);
    } catch (error) {
      console.error("[WeatherInsightsPage] Failed to load weather by city", error);
      setStatus(weatherData ? "ready" : "error");
      setErrorMessage(
        getFriendlyWeatherError(error, "Unable to fetch weather for that city.")
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadWeatherFromCurrentLocation();
  }, []);

  const fieldAlert = useMemo(
    () => weatherData?.fieldAlert || null,
    [weatherData]
  );

  const sprayWindow = useMemo(
    () => weatherData?.sprayWindow || null,
    [weatherData]
  );

  const recommendations = useMemo(
    () => weatherData?.recommendations || null,
    [weatherData]
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Weather Care"
        title="Weather insights"
        description="Use your current location or enter a city to view weather conditions, crop alerts, spray timing, and a 5-day forecast."
        actions={
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={loadWeatherFromCurrentLocation}
              className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
            >
              {locationStatus === "loading" ? "Checking location..." : "Use Current Location"}
            </button>
            <button
              type="button"
              onClick={() => loadWeatherFromCity(manualCity)}
              className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
            >
              {isRefreshing ? "Loading..." : "Check City Weather"}
            </button>
          </div>
        }
      />

      <SectionCard
        title="Location and access"
        description="Choose your current location or search by city anytime."
      >
        {!isUsingCurrentLocation && (
          <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr_auto]">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-700">City name</span>
              <input
                value={manualCity}
                onChange={(event) => setManualCity(event.target.value)}
                placeholder="Enter city name"
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
              />
            </label>

            <div className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              <p className="font-medium text-slate-800">Location status</p>
              <p className="mt-2">
                {weatherData ? "Location loaded from city search" : "Enter a city name to search"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => loadWeatherFromCity(manualCity)}
              className="self-end rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
            >
              Check City
            </button>
          </div>
        )}

        {isUsingCurrentLocation && weatherData && (
          <div className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            <p className="font-medium text-slate-800">📍 Current Location</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">
              {weatherData.locationName}, {weatherData.state}
            </p>
            <p className="mt-2 text-sm text-slate-600">Detected via geolocation</p>
          </div>
        )}

        {errorMessage ? (
          <div className="mt-4 rounded-3xl bg-amber-50 p-5 text-sm leading-7 text-amber-700">
            <p>{errorMessage}</p>
            <button
              type="button"
              onClick={() => {
                if (isUsingCurrentLocation) {
                  loadWeatherFromCurrentLocation();
                } else {
                  loadWeatherFromCity(manualCity);
                }
              }}
              className="mt-4 rounded-2xl bg-white px-4 py-2 font-semibold text-slate-800 shadow-sm transition hover:bg-slate-100"
            >
              Retry
            </button>
          </div>
        ) : null}
      </SectionCard>

      {(status === "loading" || status === "refreshing") && !weatherData ? (
        <SectionCard title="Fetching weather data" description="Please wait while weather details are being prepared.">
          <div className="flex min-h-64 items-center justify-center rounded-3xl bg-slate-50 text-center text-sm text-slate-500">
            Loading weather details...
          </div>
        </SectionCard>
      ) : null}

      {status === "ready" && weatherData ? (
        <>
          <div className="mb-4 rounded-3xl border border-emerald-100 bg-emerald-50 p-6">
            <h2 className="text-2xl font-bold text-emerald-900">
              📍 {weatherData.locationName}, {weatherData.state}
            </h2>
            <p className="mt-2 text-sm text-emerald-700">
              {isUsingCurrentLocation ? "Current location" : "Selected location"}
            </p>
          </div>

          <div className="grid gap-5 xl:grid-cols-4">
            <WeatherMetricCard
              label="Current Temperature"
              value={`${weatherData.current.temperature} deg C`}
              detail={`Detected via ${isUsingCurrentLocation ? "geolocation" : "city search"}`}
              tone="amber"
            />
            <WeatherMetricCard
              label="Humidity"
              value={`${weatherData.current.humidity}%`}
              detail="Relative humidity affecting foliar disease pressure and crop stress."
              tone="blue"
            />
            <WeatherMetricCard
              label="Rainfall"
              value={`${weatherData.current.rainfall} mm`}
              detail="Recent rainfall estimate for planning field work."
              tone="emerald"
            />
            <WeatherMetricCard
              label="Wind Speed"
              value={`${weatherData.current.windSpeed} km/h`}
              detail={`Last updated at ${formatWeatherTimestamp(weatherData.updatedAt)}`}
              tone="rose"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.5fr_0.9fr]">
            <SectionCard
              title="Field advisory status"
              description="Simple weather-based guidance for field work and spray decisions."
            >
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                  <StatusBadge tone={fieldAlert?.tone || "emerald"}>
                    {fieldAlert?.label || "Stable field conditions"}
                  </StatusBadge>
                  <p className="mt-4 text-sm leading-7 text-slate-600">
                    {fieldAlert?.detail || "Weather insights will appear here."}
                  </p>
                </div>
                <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                  <StatusBadge tone="emerald">{sprayWindow?.label || "Spray guidance"}</StatusBadge>
                  <p className="mt-4 text-sm leading-7 text-slate-600">
                    {sprayWindow?.detail || "Spray timing guidance will appear here."}
                  </p>
                </div>
              </div>
            </SectionCard>

            <SectionCard
              title="Recommendation cards"
              description="Helpful suggestions based on the latest weather conditions."
            >
              <div className="space-y-4">
                <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                  <p className="text-sm font-semibold text-slate-900">Irrigation advice</p>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {recommendations?.irrigationAdvice || "Irrigation advice will appear here."}
                  </p>
                </div>
                <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                  <p className="text-sm font-semibold text-slate-900">Spray advice</p>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {recommendations?.sprayAdvice || "Spray advice will appear here."}
                  </p>
                </div>
                <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                  <p className="text-sm font-semibold text-slate-900">Crop care alert</p>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {recommendations?.cropCareAlert || "Crop care alert will appear here."}
                  </p>
                </div>
              </div>
            </SectionCard>
          </div>

          <SectionCard
            title="5-day forecast"
            description="A quick look at the coming days to support planning."
          >
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              {weatherData.forecast.map((day) => (
                <ForecastDayCard key={day.day} day={day} />
              ))}
            </div>
          </SectionCard>
        </>
      ) : null}
    </div>
  );
}
