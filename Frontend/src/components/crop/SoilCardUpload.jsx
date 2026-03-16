export default function SoilCardUpload({
  file,
  onFileChange,
  onRemove,
  isProcessing,
}) {
  return (
    <div className="space-y-5">
      <label className="group flex min-h-72 cursor-pointer flex-col items-center justify-center rounded-[2rem] border border-dashed border-emerald-200 bg-[linear-gradient(180deg,#f6fbf4_0%,#edf7f0_100%)] px-8 py-10 text-center transition hover:border-emerald-400 hover:bg-white">
        <span className="rounded-full bg-emerald-100 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
          Soil Health Card Upload
        </span>
        <p className="mt-6 text-2xl font-semibold tracking-tight text-slate-950">
          Drag and drop your Soil Health Card here
        </p>
        <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600">
          Upload your soil report and the platform will read the key soil values, then suggest a crop
          match for the field.
        </p>
        <div className="mt-6 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition group-hover:bg-emerald-600">
          Browse file
        </div>
        <p className="mt-5 text-sm text-slate-500">Supported formats: PDF, JPG, PNG</p>
        <input
          type="file"
          accept=".pdf,image/png,image/jpeg,image/jpg"
          className="hidden"
          onChange={onFileChange}
        />
      </label>

      {file ? (
        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Selected file</p>
              <p className="mt-2 text-lg font-semibold text-slate-950">{file.name}</p>
              <p className="mt-2 text-sm text-slate-500">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onRemove}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:text-rose-700"
              >
                Remove file
              </button>
              <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                {isProcessing ? "Processing upload..." : "Ready for recommendation"}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
