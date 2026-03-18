function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-current">
      <path d="M12 2C6.48 2 2 6.59 2 12.25c0 4.53 2.87 8.36 6.84 9.72.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.88-2.78.62-3.37-1.21-3.37-1.21-.45-1.19-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.86.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.15-4.56-5.13 0-1.13.39-2.05 1.03-2.77-.1-.26-.45-1.31.1-2.73 0 0 .84-.28 2.75 1.06A9.3 9.3 0 0 1 12 6.82c.85 0 1.71.12 2.51.36 1.91-1.34 2.75-1.06 2.75-1.06.55 1.42.2 2.47.1 2.73.64.72 1.03 1.64 1.03 2.77 0 3.99-2.35 4.87-4.59 5.12.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.8 0 .27.18.6.69.49A10.27 10.27 0 0 0 22 12.25C22 6.59 17.52 2 12 2Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-current">
      <path d="M6.94 8.5H3.56V19.5h3.38V8.5ZM5.25 3.5A1.97 1.97 0 0 0 3.25 5.47c0 1.09.87 1.97 1.97 1.97h.03a1.97 1.97 0 1 0 0-3.94ZM20.75 13.02c0-3.36-1.79-4.92-4.18-4.92-1.93 0-2.79 1.08-3.27 1.84V8.5H9.92c.04.96 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.89.26-.66.84-1.35 1.83-1.35 1.29 0 1.81 1.02 1.81 2.52v5.86h3.38l.01-6.48Z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-emerald-100/80 bg-white/70 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 px-4 py-6 text-center md:px-8 lg:flex-row lg:items-center lg:justify-between lg:text-left">
        <div>
          <p className="text-sm font-semibold text-slate-950">Ponduru Sampath Kumar</p>
          <p className="mt-1 text-sm text-slate-600">Built with passion for smart agriculture</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-end">
          <a
            href="https://github.com/sampath-2006"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
          >
            <GithubIcon />
            <span>GitHub</span>
          </a>
          <a
            href="https://www.linkedin.com/in/sampath-kumar-ponduru-5aa694356/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
          >
            <LinkedinIcon />
            <span>LinkedIn</span>
          </a>
        </div>

        <p className="text-xs text-slate-500">
          Copyright {new Date().getFullYear()} FieldScholar. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
