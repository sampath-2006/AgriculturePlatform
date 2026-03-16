import { useEffect, useMemo, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import StatusBadge from "../components/common/StatusBadge";
import ForecastDayCard from "../components/weather/ForecastDayCard";
import WeatherMetricCard from "../components/weather/WeatherMetricCard";
import {
  getSupportedCities,
  getWeatherByCity,
  getWeatherByCoordinates,
} from "../services/weatherService";
import {
  formatWeatherTimestamp,
  getCurrentPosition,
  getFieldAlert,
  getSprayWindow,
  getWeatherRecommendations,
} from "../utils/weatherUtils";

export default function WeatherInsightsPage() {
  const [weatherData, setWeatherData] = useState(null);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [manualCity, setManualCity] = useState("Hyderabad");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadWeatherFromCurrentLocation = async () => {
    try {
      setStatus("loading");
      setErrorMessage("");
      const position = await getCurrentPosition();
      const payload = await getWeatherByCoordinates(
        position.coords.latitude,
        position.coords.longitude
      );
      setWeatherData(payload);
      setStatus("ready");
    } catch (error) {
      if (error.code === 1) {
        setStatus("denied");
        setErrorMessage("Location permission denied. Use the manual city fallback below.");
      } else {
        setStatus("error");
        setErrorMessage(error.message || "Unable to fetch location-aware weather.");
      }
    }
  };

  const loadWeatherFromCity = async (cityName) => {
    try {
      setIsRefreshing(true);
      setErrorMessage("");
      const payload = await getWeatherByCity(cityName);
      setWeatherData(payload);
      setStatus("ready");
    } catch (error) {
      setStatus("error");
      setErrorMessage(error.message || "Unable to fetch weather for that city.");
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadWeatherFromCurrentLocation();
  }, []);

  const fieldAlert = useMemo(
    () => (weatherData ? getFieldAlert(weatherData.current) : null),
    [weatherData]
  );

  const sprayWindow = useMemo(
    () => (weatherData ? getSprayWindow(weatherData.current) : null),
    [weatherData]
  );

  const recommendations = useMemo(
    () => (weatherData ? getWeatherRecommendations(weatherData.current) : null),
    [weatherData]
  );

  const supportedCities = getSupportedCities();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Location-Aware Module"
        title="Weather insights"
        description="This module detects the user's current location with the browser Geolocation API, then loads weather insights, field alerts, spray guidance, and a 5-day forecast."
        actions={
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={loadWeatherFromCurrentLocation}
              className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
            >
              {status === "loading" ? "Detecting location..." : "Use Current Location"}
            </button>
            <button
              type="button"
              onClick={() => loadWeatherFromCity(manualCity)}
              className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
            >
              {isRefreshing ? "Refreshing..." : "Refresh Weather"}
            </button>
          </div>
        }
      />

      <SectionCard
        title="Location and access"
        description="If geolocation is denied or unavailable, use the manual fallback to load weather by city."
      >
        <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr_auto]">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-700">Manual city input</span>
            <input
              value={manualCity}
              onChange={(event) => setManualCity(event.target.value)}
              list="supported-weather-cities"
              placeholder="Enter city name"
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
            />
            <datalist id="supported-weather-cities">
              {supportedCities.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </label>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            <p className="font-medium text-slate-800">Permission status</p>
            <p className="mt-2">
              {status === "loading"
                ? "Requesting browser location access..."
                : status === "denied"
                  ? "Permission denied"
                  : status === "error"
                    ? "Error encountered"
                    : "Location connected"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadWeatherFromCity(manualCity)}
            className="self-end rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
          >
            Load City
          </button>
        </div>

        {errorMessage ? (
          <div className="mt-4 rounded-3xl bg-amber-50 p-5 text-sm leading-7 text-amber-700">
            {errorMessage}
          </div>
        ) : null}
      </SectionCard>

      {status === "loading" && !weatherData ? (
        <SectionCard title="Fetching current location weather" description="Please wait while the app reads the browser location and prepares field weather insights.">
          <div className="flex min-h-64 items-center justify-center rounded-3xl bg-slate-50 text-center text-sm text-slate-500">
            Loading current-location weather data...
          </div>
        </SectionCard>
      ) : null}

      {status === "ready" && weatherData ? (
        <>
          <div className="grid gap-5 xl:grid-cols-4">
            <WeatherMetricCard
              label="Current Temperature"
              value={`${weatherData.current.temperature} deg C`}
              detail={`Location: ${weatherData.locationName}, ${weatherData.state}`}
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
              detail="Short-term rainfall estimate used for advisory calculations."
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
              description="Weather-derived spray and field-risk intelligence updates automatically from the current weather conditions."
            >
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                  <StatusBadge tone={fieldAlert.tone}>{fieldAlert.label}</StatusBadge>
                  <p className="mt-4 text-sm leading-7 text-slate-600">{fieldAlert.detail}</p>
                </div>
                <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                  <StatusBadge tone="emerald">{sprayWindow.label}</StatusBadge>
                  <p className="mt-4 text-sm leading-7 text-slate-600">{sprayWindow.detail}</p>
                </div>
              </div>
            </SectionCard>

            <SectionCard
              title="Recommendation cards"
              description="Weather-driven field decisions that update dynamically."
            >
              <div className="space-y-4">
                <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                  <p className="text-sm font-semibold text-slate-900">Irrigation advice</p>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{recommendations.irrigationAdvice}</p>
                </div>
                <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                  <p className="text-sm font-semibold text-slate-900">Spray advice</p>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{recommendations.sprayAdvice}</p>
                </div>
                <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                  <p className="text-sm font-semibold text-slate-900">Crop care alert</p>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{recommendations.cropCareAlert}</p>
                </div>
              </div>
            </SectionCard>
          </div>

          <SectionCard
            title="5-day forecast"
            description="Short forecast cards derived from the current location weather model."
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
