export default function ForecastDayCard({ day }) {
  return (
    <div className="rounded-3xl border border-slate-100 bg-slate-50/80 p-5">
      <p className="text-sm font-semibold text-slate-900">{day.day}</p>
      <p className="mt-4 text-2xl font-semibold text-slate-950">{day.temperature} deg C</p>
      <div className="mt-4 space-y-2 text-sm text-slate-600">
        <p>Humidity: {day.humidity}%</p>
        <p>Rainfall: {day.rainfall} mm</p>
        <p>Wind: {day.windSpeed} km/h</p>
      </div>
    </div>
  );
}
