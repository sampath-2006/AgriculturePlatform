export default function MapFilters({
  selectedCrop,
  selectedState,
  cropOptions,
  stateOptions,
  onCropChange,
  onStateChange,
  onReset,
  onLocate,
  onRefresh,
  isRefreshing,
  isLocating,
}) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-600">Map Filters</p>
      <div className="mt-5 grid gap-4">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-700">Crop</span>
          <select
            value={selectedCrop}
            onChange={(event) => onCropChange(event.target.value)}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
          >
            <option value="">All Crops</option>
            {cropOptions.map((crop) => (
              <option key={crop} value={crop}>
                {crop}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-700">State</span>
          <select
            value={selectedState}
            onChange={(event) => onStateChange(event.target.value)}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
          >
            <option value="">All States</option>
            {stateOptions.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 grid gap-3">
        <button
          type="button"
          onClick={onLocate}
          disabled={isLocating}
          className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLocating ? "Locating..." : "Locate Me"}
        </button>
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isRefreshing ? "Refreshing..." : "Refresh Map"}
        </button>
        <button
          type="button"
          onClick={onReset}
          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
        >
          Reset Filters
        </button>
      </div>
    </div>
  );
}
