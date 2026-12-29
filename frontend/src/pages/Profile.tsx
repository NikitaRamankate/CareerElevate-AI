import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  Briefcase,
  Check,
  Code2,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Mic,
  Save,
  User,
} from "lucide-react";
import API, { apiError } from "../api";
import Nav from "../components/Nav";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../components/toast-context";

interface Stats {
  prep_guides: number;
  applications_total: number;
  applications_by_status: Record<string, number>;
  interviews_total: number;
  interviews_completed: number;
  avg_interview_score: number | null;
  coding_solved: number;
  coding_submissions: number;
  mock_tests_taken: number;
  daily_streak_days: number;
  recent_activity: Array<{
    type: string;
    title: string;
    status: string;
    score?: number | null;
    timestamp?: string | null;
  }>;
}

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [stats, setStats] = useState<Stats | null>(null);
  const [name, setName] = useState(user?.name || "");
  const [targetRole, setTargetRole] = useState(user?.target_role || "");
  const [location, setLocation] = useState(user?.location || "");
  const [experienceLevel, setExperienceLevel] = useState(user?.experience_level || "entry");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user?.name || "");
    setTargetRole(user?.target_role || "");
    setLocation(user?.location || "");
    setExperienceLevel(user?.experience_level || "entry");
  }, [user]);

  useEffect(() => {
    API.get<Stats>("/auth/stats")
      .then((res) => setStats(res.data))
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.patch("/auth/me", {
        name: name.trim(),
        target_role: targetRole.trim(),
        location: location.trim(),
        experience_level: experienceLevel,
      });
      await refreshUser();
      toast.success("Profile updated");
    } catch (err) {
      toast.error(apiError(err, "Could not update profile"));
    } finally {
      setSaving(false);
    }
  };

  const pipeline = stats?.applications_by_status || {};

  return (
    <div className="min-h-screen bg-paper">
      <Nav />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
        {/* Profile Header */}
        <div className="card flex flex-wrap items-center justify-between gap-6 p-7 sm:p-8">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-ink text-white">
              <User size={34} />
            </div>
            <div>
              <h1 className="text-3xl font-semibold text-ink">{user?.name || "Your Profile"}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-graphite">
                <span className="inline-flex items-center gap-1.5">
                  <Mail size={14} /> {user?.email}
                </span>
                {user?.email_verified ? (
                  <span className="chip border-emerald-200 bg-emerald-50 text-emerald-700">
                    <Check size={11} /> Verified
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const res = await API.post("/auth/send-verification");
                        toast.success(res.data?.message || "Verification email sent.");
                      } catch (err) {
                        toast.error(apiError(err, "Could not send verification email."));
                      }
                    }}
                    className="chip cursor-pointer border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-400"
                  >
                    Verify email
                  </button>
                )}
                {user?.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={14} /> {user.location}
                  </span>
                )}
              </div>
              {user?.target_role && (
                <span className="chip chip-ink mt-3">{user.target_role}</span>
              )}
            </div>
          </div>

          <Link to="/dashboard" className="btn btn-secondary btn-sm">
            Back to Dashboard
          </Link>
        </div>

        {/* Live MongoDB Stats */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { icon: FileText, label: "Prep guides", value: stats?.prep_guides ?? 0 },
            { icon: Briefcase, label: "Applications", value: stats?.applications_total ?? 0 },
            { icon: Mic, label: "Avg interview", value: stats?.avg_interview_score != null ? `${stats.avg_interview_score}%` : "—" },
            { icon: Code2, label: "Coding solved", value: stats?.coding_solved ?? 0 },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="card p-5">
              <Icon size={18} className="text-graphite" />
              <p className="mt-3 font-display text-3xl font-semibold text-ink">{value}</p>
              <p className="mt-1 text-xs text-graphite">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1fr]">
          {/* Edit Profile Form */}
          <form onSubmit={handleSave} className="card space-y-5 p-6 sm:p-8">
            <div>
              <h2 className="text-xl font-semibold text-ink">Career preferences</h2>
              <p className="mt-1 text-sm text-graphite">
                Used to personalise your AI coach, interview questions, and job searches.
              </p>
            </div>

            <div>
              <label className="label mb-1.5">Full name</label>
              <input className="field" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>

            <div>
              <label className="label mb-1.5">Target role</label>
              <input
                className="field"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Full Stack Developer, Software Engineer"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label mb-1.5">Preferred location</label>
                <input
                  className="field"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Bengaluru, India"
                />
              </div>
              <div>
                <label className="label mb-1.5">Experience level</label>
                <select
                  className="field"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                >
                  <option value="entry">Entry level (0–2 yrs)</option>
                  <option value="mid">Mid level (3–5 yrs)</option>
                  <option value="senior">Senior (6+ yrs)</option>
                </select>
              </div>
            </div>

            <button type="submit" disabled={saving} className="btn btn-primary w-full">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {saving ? "Saving..." : "Save changes"}
            </button>
          </form>

          {/* Application Pipeline + Skills + Activity */}
          <div className="space-y-6">
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-ink">Application pipeline</h2>
                <Link to="/applied-jobs" className="text-xs font-medium text-graphite hover:text-ink">
                  Open tracker →
                </Link>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {[
                  ["shortlisted", "Shortlisted"],
                  ["applied", "Applied"],
                  ["online_test", "Online test"],
                  ["interview", "Interview"],
                  ["offer", "Offer"],
                  ["rejected", "Rejected"],
                ].map(([key, label]) => (
                  <div key={key} className="rounded-xl border border-line bg-paper p-3 text-center">
                    <p className="font-display text-2xl font-semibold text-ink">{pipeline[key] ?? 0}</p>
                    <p className="text-[11px] text-graphite">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-lg font-semibold text-ink">Resume skills</h2>
              {user?.resume_skills && user.resume_skills.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {user.resume_skills.map((s) => (
                    <span key={s} className="chip">
                      <Check size={11} /> {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-graphite">
                  Upload a resume on your <Link to="/dashboard" className="underline text-ink">Dashboard</Link> to extract skills automatically.
                </p>
              )}
            </div>

            <div className="card p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
                <Award size={18} /> Recent activity
              </h2>
              {stats?.recent_activity && stats.recent_activity.length > 0 ? (
                <ul className="mt-4 divide-y divide-line">
                  {stats.recent_activity.map((item, idx) => (
                    <li key={idx} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <span className="truncate text-ink">{item.title}</span>
                      <span className="chip shrink-0 capitalize">
                        {item.score != null ? `${item.score}%` : item.status.replace("_", " ")}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-graphite">Your recent interviews and tracked jobs will appear here.</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
