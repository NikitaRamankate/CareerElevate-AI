import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import API, { apiError } from "../api";
import AuthLayout, { PasswordField } from "../components/AuthLayout";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError("Reset token is missing from the link.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await API.post("/auth/reset-password", { token, new_password: password });
      setDone(true);
    } catch (err) {
      setError(apiError(err, "Reset link is invalid or expired."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      headline="Choose a new password."
      subtext="Pick a strong password to keep your CareerElevate AI account secure."
    >
      {done ? (
        <div className="space-y-4">
          <CheckCircle2 className="h-10 w-10 text-emerald-600" />
          <h2 className="text-3xl font-semibold">Password updated</h2>
          <p className="text-graphite">Your password has been changed. Sign in with your new password.</p>
          <Link to="/login" className="btn btn-primary btn-lg mt-4 w-full">
            Sign in
          </Link>
        </div>
      ) : (
        <>
          <h2 className="text-3xl font-semibold">Set new password</h2>
          <p className="mt-2 text-graphite">Enter and confirm your new password below.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <label htmlFor="password" className="label">New password</label>
              <PasswordField
                id="password"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="confirm" className="label">Confirm password</label>
              <PasswordField
                id="confirm"
                value={confirm}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirm(e.target.value)}
                required
                minLength={6}
              />
            </div>

            {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}

            <button type="submit" disabled={loading || !token} className="btn btn-primary btn-lg w-full">
              {loading ? "Updating..." : "Update password"}
            </button>
          </form>

          {!token && (
            <p className="mt-4 text-sm text-amber-700">
              No reset token found. Request a new link from{" "}
              <Link to="/forgot-password" className="underline">Forgot password</Link>.
            </p>
          )}
        </>
      )}
    </AuthLayout>
  );
}
