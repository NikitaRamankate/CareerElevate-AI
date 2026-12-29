import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import API, { apiError } from "../api";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../contexts/AuthContext";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const { refreshUser, isLoggedIn } = useAuth();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Verification token is missing from the link.");
      return;
    }
    API.post("/auth/verify-email", { token })
      .then(async (res) => {
        setStatus("success");
        setMessage(res.data?.message || "Email verified successfully.");
        await refreshUser();
      })
      .catch((err) => {
        setStatus("error");
        setMessage(apiError(err, "This verification link is invalid or has expired."));
      });
  }, [token, refreshUser]);

  return (
    <AuthLayout
      headline="Email verification."
      subtext="Keeping your CareerElevate AI account verified and secure."
    >
      <div className="space-y-4">
        {status === "loading" && (
          <>
            <Loader2 className="h-9 w-9 animate-spin text-ink" />
            <h2 className="text-2xl font-semibold">Verifying your email...</h2>
          </>
        )}
        {status === "success" && (
          <>
            <CheckCircle2 className="h-10 w-10 text-emerald-600" />
            <h2 className="text-3xl font-semibold">Email verified</h2>
            <p className="text-graphite">{message}</p>
            <Link to={isLoggedIn ? "/dashboard" : "/login"} className="btn btn-primary btn-lg w-full">
              {isLoggedIn ? "Go to Dashboard" : "Sign in"}
            </Link>
          </>
        )}
        {status === "error" && (
          <>
            <AlertCircle className="h-10 w-10 text-red-600" />
            <h2 className="text-3xl font-semibold">Verification failed</h2>
            <p className="text-graphite">{message}</p>
            <Link to={isLoggedIn ? "/profile" : "/login"} className="btn btn-primary btn-lg w-full">
              {isLoggedIn ? "Back to Profile" : "Back to Sign in"}
            </Link>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
