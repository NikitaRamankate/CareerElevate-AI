import { Suspense, lazy } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";

import { useAuth } from "./contexts/AuthContext";
import ScrollToTop from "./shared/components/ScrollToTop";

// Eagerly loaded landing & auth shell for instant first paint
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import VerifyEmail from "./pages/VerifyEmail";

// Route-level code splitting for heavy modules (Monaco, Recharts, feature suites)
const Dashboard = lazy(() => import("./pages/Dashboard"));
const PreparationGuide = lazy(() => import("./pages/PreparationGuide"));
const PrepHistory = lazy(() => import("./pages/PrepHistory"));
const Jobs = lazy(() => import("./pages/Jobs"));
const AppliedJobs = lazy(() => import("./pages/AppliedJobs"));
const MockInterview = lazy(() => import("./pages/MockInterview"));
const Profile = lazy(() => import("./pages/Profile"));

const AIInterviewPrep = lazy(() => import("./features/ai-interview-prep"));
const CompanyPrepApp = lazy(() => import("./features/company-prep/App"));
const LearningResources = lazy(() => import("./features/learning-resources"));

const About = lazy(() => import("./pages/About"));
const Features = lazy(() => import("./pages/Features"));
const Support = lazy(() => import("./pages/Support"));
const Company = lazy(() => import("./pages/Company"));
const Pricing = lazy(() => import("./pages/Pricing"));
const Contact = lazy(() => import("./pages/Contact"));
const Sitemap = lazy(() => import("./pages/Sitemap"));

function PageLoader() {
  return (
    <div className="flex min-h-[60dvh] items-center justify-center bg-paper">
      <Loader2 className="h-7 w-7 animate-spin text-ink" />
    </div>
  );
}

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { isLoggedIn, loading } = useAuth();
  if (loading) return <PageLoader />;
  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

function GuestRoute({ children }: { children: JSX.Element }) {
  const { isLoggedIn, loading } = useAuth();
  if (loading) return <PageLoader />;
  return isLoggedIn ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  const { pathname } = useLocation();

  return (
    <>
      <ScrollToTop />
      <div key={pathname.split("/")[1] || "home"} className="page-enter">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public Landing */}
            <Route path="/" element={<Home />} />

            {/* Auth */}
            <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />

            {/* Protected Workspace Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/preparation-guide" element={<ProtectedRoute><PreparationGuide /></ProtectedRoute>} />
            <Route path="/prep-history" element={<ProtectedRoute><PrepHistory /></ProtectedRoute>} />
            <Route path="/jobs" element={<ProtectedRoute><Jobs /></ProtectedRoute>} />
            <Route path="/applied-jobs" element={<ProtectedRoute><AppliedJobs /></ProtectedRoute>} />
            <Route path="/mock-interview" element={<ProtectedRoute><MockInterview /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

            {/* Feature Suites */}
            <Route path="/ai-interview-prep/*" element={<AIInterviewPrep />} />
            <Route path="/company-prep/*" element={<CompanyPrepApp />} />
            <Route path="/learning-resources/*" element={<LearningResources />} />

            {/* Info Pages */}
            <Route path="/about" element={<About />} />
            <Route path="/features" element={<Features />} />
            <Route path="/support" element={<Support />} />
            <Route path="/company" element={<Company />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/sitemap" element={<Sitemap />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>
    </>
  );
}
