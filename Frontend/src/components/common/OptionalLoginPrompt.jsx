import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function OptionalLoginPrompt({
  title = "Login to save your data or unlock advanced features",
  description = "You can use the platform without an account. Sign in when you want a personalized workspace and secure access to account-based features.",
  compact = false,
}) {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return null;
  }

  return (
    <div
      className={`rounded-3xl border border-emerald-200 bg-[linear-gradient(135deg,_rgba(236,253,245,0.98),_rgba(240,249,255,0.98))] ${
        compact ? "p-4" : "p-5"
      }`}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-700">Optional Login</p>
          <h3 className={`mt-2 font-semibold text-slate-950 ${compact ? "text-base" : "text-lg"}`}>{title}</h3>
          <p className="mt-2 text-sm leading-7 text-slate-600">{description}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/login"
            className="rounded-2xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:border-emerald-300 hover:text-emerald-800"
          >
            Login
          </Link>
          <Link
            to="/signup"
            className="rounded-2xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}
