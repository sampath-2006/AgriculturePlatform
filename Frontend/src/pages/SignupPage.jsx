import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import Footer from "../components/layout/Footer";
import { useAuth } from "../context/AuthContext";

export default function SignupPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      await signup(form);
      navigate("/app/dashboard", { replace: true });
    } catch (submitError) {
      setError(submitError.response?.data?.error || "Unable to create your account right now.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.14),_transparent_35%),linear-gradient(180deg,_#eff6ef_0%,_#f8fafc_100%)]">
      <div className="flex-1 px-4 py-10">
        <div className="mx-auto grid min-h-[calc(100vh-12rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="hidden rounded-[36px] bg-[linear-gradient(145deg,_#052e2b,_#0f172a)] p-10 text-white shadow-[0_30px_80px_rgba(15,23,42,0.16)] lg:block">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-emerald-300">FieldScholar</p>
            <h1 className="mt-6 text-5xl font-semibold leading-tight">Create your secure farming account.</h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-300">
              Create an account when you want a more personal workspace, secure access, and future account-based features.
            </p>
          </div>

          <div className="rounded-[36px] border border-white/70 bg-white/90 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.08)] backdrop-blur md:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-600">Create Account</p>
            <h2 className="mt-4 text-3xl font-semibold text-slate-950">Sign up for FieldScholar</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Accounts are optional. Sign up if you want a secure profile and a smoother personalized experience.
            </p>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Name</span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                  placeholder="Enter your name"
                  required
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-slate-700">Email</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                  placeholder="Enter your email"
                  required
                />
              </label>

              <div className="grid gap-5 md:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Password</span>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                    placeholder="Create a password"
                    required
                  />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Confirm Password</span>
                  <input
                    type="password"
                    value={form.confirmPassword}
                    onChange={(event) => setForm((current) => ({ ...current, confirmPassword: event.target.value }))}
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                    placeholder="Confirm your password"
                    required
                  />
                </label>
              </div>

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
                {isSubmitting ? "Creating account..." : "Sign Up"}
              </button>
            </form>

            <p className="mt-6 text-sm text-slate-600">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-emerald-700 hover:text-emerald-600">
                Log in
              </Link>
            </p>
            <p className="mt-3 text-sm text-slate-500">
              Want to explore first?{" "}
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
