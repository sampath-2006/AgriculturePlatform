import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import Footer from "../components/layout/Footer";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setIsSubmitting(true);
      setError("");
      await login({ email, password });
      navigate(location.state?.from?.pathname || "/app/dashboard", { replace: true });
    } catch (submitError) {
      setError(submitError.response?.data?.error || "Unable to log in right now.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.14),_transparent_35%),linear-gradient(180deg,_#eff6ef_0%,_#f8fafc_100%)]">
      <div className="flex-1 px-4 py-10">
        <div className="mx-auto grid min-h-[calc(100vh-12rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="hidden rounded-[36px] bg-slate-950 p-10 text-white shadow-[0_30px_80px_rgba(15,23,42,0.16)] lg:block">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-emerald-300">FieldScholar</p>
            <h1 className="mt-6 text-5xl font-semibold leading-tight">Welcome back to your farming workspace.</h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-300">
              Sign in to keep your workspace personalized, save account-based activity, and access secure enhancements whenever you need them.
            </p>
          </div>

          <div className="rounded-[36px] border border-white/70 bg-white/90 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.08)] backdrop-blur md:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-600">Secure Login</p>
            <h2 className="mt-4 text-3xl font-semibold text-slate-950">Log in to continue</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Login is optional. Use your email and password when you want your account-based features and saved session.
            </p>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                  placeholder="Enter your email"
                  required
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-slate-700">Password</span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                  placeholder="Enter your password"
                  required
                />
              </label>

              {error ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Logging in..." : "Log In"}
              </button>
            </form>

            <p className="mt-6 text-sm text-slate-600">
              New to FieldScholar?{" "}
              <Link to="/signup" className="font-semibold text-emerald-700 hover:text-emerald-600">
                Create your account
              </Link>
            </p>
            <p className="mt-3 text-sm text-slate-500">
              Prefer to keep browsing first?{" "}
              <Link to="/app/dashboard" className="font-semibold text-slate-900 hover:text-emerald-700">
                Continue as guest
              </Link>
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
