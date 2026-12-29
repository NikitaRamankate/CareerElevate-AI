import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Mail } from "lucide-react";
import API, { apiError } from "../api";
import AuthLayout from "../components/AuthLayout";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await API.post("/auth/forgot-password", { email: email.trim() });
      setSent(true);
    } catch (err) {
      setError(apiError(err, "Could not process your request. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      headline="Reset your password."
      subtext="Enter your email and we will send you a secure password reset link."
    >
      {sent ? (
        <div className="space-y-4">
          <CheckCircle2 className="h-10 w-10 text-emerald-600" />
          <h2 className="text-3xl font-semibold">Check your inbox</h2>
          <p className="text-graphite">
            If an account exists for <strong className="text-ink">{email}</strong>, we have sent a password reset link that expires in 1 hour.
          </p>
          <Link to="/login" className="btn btn-primary btn-lg mt-4 w-full">
            Back to sign in
          </Link>
        </div>
      ) : (
        <>
          <h2 className="text-3xl font-semibold">Forgot password</h2>
          <p className="mt-2 text-graphite">We&apos;ll email you a link to set a new password.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <label htmlFor="email" className="label">Email</label>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-mute" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="field pl-10"
                />
              </div>
            </div>

            {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}

            <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">
              {loading ? "Sending link..." : "Send reset link"}
            </button>
          </form>

          <p className="mt-8 text-sm text-graphite">
            Remembered it?{" "}
            <Link to="/login" className="font-semibold text-ink underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
