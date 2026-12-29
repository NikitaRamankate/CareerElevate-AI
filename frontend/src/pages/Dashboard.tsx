import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Check,
  Code2,
  FileText,
  History,
  Kanban,
  Loader2,
  Mic,
  Sparkles,
  Upload,
} from "lucide-react";
import API, { apiError } from "../api";
import Nav from "../components/Nav";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../components/toast-context";

interface Stats {
  prep_guides: number;
  applications_total: number;
  interviews_completed: number;
  avg_interview_score: number | null;
  coding_solved: number;
  mock_tests_taken: number;
}

const STATUS_STEPS = [
  "Reading your resume PDF",
  "Comparing skills against the job description",
  "Building your 7-day preparation guide",
];

const WORKSPACE_MODULES = [
  {
    icon: Briefcase,
    title: "Job Finder & Match Scores",
    desc: "Live listings scored against your resume skills with daily alerts.",
    to: "/jobs",
  },
  {
    icon: Kanban,
    title: "Application Tracker",
    desc: "Board from Shortlisted to Offer with notes, dates & saved kits.",
    to: "/applied-jobs",
  },
  {
    icon: Mic,
    title: "AI Interview Suite",
    desc: "Multi-mode interviews, voice mock sessions, AI coach & question bank.",
    to: "/ai-interview-prep",
  },
  {
    icon: Building2,
    title: "Company-Wise Prep",
    desc: "Company profiles, side-by-side compare, mock tests & daily challenges.",
    to: "/company-prep",
  },
  {
    icon: Code2,
    title: "Coding Practice Lab",
    desc: "Monaco editor with JDoodle execution & AI test-case validation.",
    to: "/company-prep/coding-practice",
  },
  {
    icon: BookOpen,
    title: "Learning Library",
    desc: "Curated documentation, tutorials & placement guides by track.",
    to: "/learning-resources",
  },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [atsResult, setAtsResult] = useState<any>(null);
  const [statusStep, setStatusStep] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    API.get("/auth/stats")
      .then((res) => setStats(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(
      () => setStatusStep((s) => Math.min(s + 1, STATUS_STEPS.length - 1)),
      5500
    );
    return () => clearInterval(timer);
  }, [loading]);

  const pickFile = (selected: File | null | undefined) => {
    if (!selected) return;
    const lower = selected.name.toLowerCase();
    const okType =
      selected.type === "application/pdf" ||
      selected.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      lower.endsWith(".pdf") ||
      lower.endsWith(".docx");
    if (!okType) {
      toast.error("Please upload your resume as a PDF or DOCX file.");
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      toast.error("Resume must be smaller than 5 MB.");
      return;
    }
    setFile(selected);
  };

  const handleAtsScan = async () => {
    if (!file) return toast.error("Please select a PDF or DOCX resume first");
    const formData = new FormData();
    formData.append("resume", file);
    formData.append("jobDescription", jobDescription);

    setScanning(true);
    try {
      const { data } = await API.post("/resume/ats-scan", formData);
      setAtsResult({ ...data.ats_analysis, resume_file: data.resume_file });
      await refreshUser();
      toast.success(`ATS Score: ${data.ats_analysis.ats_score}/100`);
    } catch (err) {
      toast.error(apiError(err, "Could not scan resume."));
    } finally {
      setScanning(false);
    }
  };

  const downloadAtsReport = () => {
    if (!atsResult) return;
    const lines = [
      `CareerElevate AI — ATS Compatibility Report`,
      `File: ${atsResult.resume_file || "resume"}`,
      `Overall ATS Score: ${atsResult.ats_score}/100`,
      `Word Count: ${atsResult.word_count}`,
      ``,
      `SCORE BREAKDOWN:`,
      ...(atsResult.breakdown || []).map((b: any) => `- ${b.label}: ${b.score}/${b.max}`),
      ``,
      `MATCHED SKILLS: ${(atsResult.matched_skills || []).join(", ") || "None"}`,
      `MISSING SKILLS: ${(atsResult.missing_skills || []).join(", ") || "None"}`,
      `MISSING KEYWORDS: ${(atsResult.missing_keywords || []).join(", ") || "None"}`,
      ``,
      `STRENGTHS:`,
      ...(atsResult.strengths || []).map((s: string) => `+ ${s}`),
      ``,
      `WEAKNESSES:`,
      ...(atsResult.weaknesses || []).map((w: string) => `- ${w}`),
      ``,
      `SUGGESTIONS:`,
      ...(atsResult.suggestions || []).map((s: string) => `* ${s}`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ats-report-${(atsResult.resume_file || "resume").replace(/\.[^.]+$/, "")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return toast.error("Please select a PDF or DOCX resume first");
    if (!jobDescription.trim()) return toast.error("Please paste a target job description");

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("jobDescription", jobDescription);

    setStatusStep(0);
    setLoading(true);
    try {
      const { data } = await API.post("/resume/upload", formData);
      if (data.ats_analysis) {
        setAtsResult({ ...data.ats_analysis, resume_file: data.resume_file });
      }
      localStorage.setItem("preparationGuide", data.preparation_guide);
      localStorage.setItem("preparationJobDescription", jobDescription);
      await refreshUser();
      toast.success("Your preparation guide is ready!");
      navigate("/preparation-guide", {
        state: {
          guide: data.preparation_guide,
          resumeFile: data.resume_file,
          jobDescription,
        },
      });
    } catch (err) {
      toast.error(apiError(err, "Could not analyze resume. Check backend & AI key configuration."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <Nav />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14">
        {/* Greeting + Stats */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-sm font-medium text-graphite">Welcome back</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink sm:text-4xl md:text-5xl">
              {user?.name || "Career Workspace"}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/prep-history" className="btn btn-secondary btn-sm">
              <History size={14} /> Prep history
            </Link>
            <Link to="/mock-interview" className="btn btn-primary btn-sm">
              <Sparkles size={14} /> Quick mock interview
            </Link>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Prep guides", value: stats?.prep_guides ?? "—" },
            { label: "Tracked jobs", value: stats?.applications_total ?? "—" },
            { label: "Interviews done", value: stats?.interviews_completed ?? "—" },
            { label: "Avg score", value: stats?.avg_interview_score != null ? `${stats.avg_interview_score}%` : "—" },
            { label: "Problems solved", value: stats?.coding_solved ?? "—" },
            { label: "Mock tests", value: stats?.mock_tests_taken ?? "—" },
          ].map((s) => (
            <div key={s.label} className="card p-4">
              <p className="text-xs text-graphite">{s.label}</p>
              <p className="mt-1 font-display text-2xl font-semibold text-ink">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Resume Upload -> 7-Day Prep Guide */}
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <form onSubmit={handleUpload} className="card p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-ink">Generate a 7-day preparation guide</h2>
                <p className="mt-1 text-sm text-graphite">
                  Upload your PDF resume and paste a job description to get skill gaps, interview questions, and a day-by-day plan with resources.
                </p>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ink text-white">
                <FileText size={20} />
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <label className="label mb-2">Resume (PDF or DOCX, max 5 MB)</label>
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    pickFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
                    dragging
                      ? "border-ink bg-neutral-100"
                      : "border-neutral-300 bg-paper hover:border-ink"
                  }`}
                >
                  {file ? (
                    <FileText size={26} className="text-ink" />
                  ) : (
                    <Upload size={24} className="text-graphite" />
                  )}
                  <span className="text-sm font-medium text-ink">
                    {file
                      ? file.name
                      : user?.resume_file
                      ? `Drop a new PDF/DOCX or click to replace (${user.resume_file})`
                      : "Drop your PDF or DOCX here or click to browse"}
                  </span>
                  <span className="text-xs text-mute">
                    {file
                      ? `${(file.size / 1024).toFixed(0)} KB — click to choose a different file`
                      : "Your extracted skills power ATS scoring, job matching, and AI personalisation."}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    className="sr-only"
                    onChange={(e) => pickFile(e.target.files?.[0])}
                  />
                </label>
              </div>

              <div>
                <label htmlFor="jd" className="label mb-2">Target Job Description</label>
                <textarea
                  id="jd"
                  rows={6}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the full job description here..."
                  className="field resize-y text-sm"
                  data-lenis-prevent
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleAtsScan}
                  disabled={scanning || loading || !file}
                  className="btn btn-secondary btn-lg sm:flex-1"
                >
                  {scanning ? (
                    <>
                      <Loader2 size={18} className="animate-spin" /> Scanning...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} /> Instant ATS Scan
                    </>
                  )}
                </button>
                <button type="submit" disabled={loading || scanning} className="btn btn-primary btn-lg sm:flex-1">
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" /> {STATUS_STEPS[statusStep]}...
                    </>
                  ) : (
                    <>
                      Build 7-day guide <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </div>
              {loading && (
                <div className="h-1.5 overflow-hidden rounded-full bg-neutral-100">
                  <div
                    className="h-full rounded-full bg-ink transition-all duration-700"
                    style={{ width: `${((statusStep + 1) / STATUS_STEPS.length) * 100}%` }}
                  />
                </div>
              )}

              {atsResult && (
                <div className="mt-4 space-y-5 rounded-2xl border border-line bg-paper p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-mute">
                        Explainable ATS Score
                      </p>
                      <p className="font-display text-4xl font-semibold text-ink">
                        {atsResult.ats_score}
                        <span className="text-lg text-mute">/100</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={downloadAtsReport}
                      className="btn btn-secondary btn-sm"
                    >
                      Download report (.txt)
                    </button>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {(atsResult.breakdown || []).map((b: any) => (
                      <div key={b.label} className="rounded-xl border border-line bg-white p-3">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-ink">{b.label}</span>
                          <span className="text-graphite">
                            {b.score}/{b.max}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 rounded-full bg-neutral-100">
                          <div
                            className="h-full rounded-full bg-ink"
                            style={{ width: `${Math.round((100 * b.score) / b.max)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {(atsResult.missing_keywords?.length > 0 || atsResult.missing_skills?.length > 0) && (
                    <div>
                      <p className="mb-2 text-xs font-semibold text-ink">Missing keywords &amp; skills</p>
                      <div className="flex flex-wrap gap-1.5">
                        {Array.from(
                          new Set([
                            ...(atsResult.missing_skills || []),
                            ...(atsResult.missing_keywords || []),
                          ])
                        )
                          .slice(0, 12)
                          .map((k: any) => (
                            <span key={String(k)} className="chip border-dashed text-graphite">
                              + {String(k)}
                            </span>
                          ))}
                      </div>
                    </div>
                  )}

                  {atsResult.suggestions?.length > 0 && (
                    <div>
                      <p className="mb-1.5 text-xs font-semibold text-ink">Top improvement suggestions</p>
                      <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-graphite">
                        {atsResult.suggestions.map((s: string, i: number) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </form>

          {/* Saved Resume Profile & Skills Snapshot */}
          <div className="card flex flex-col justify-between gap-6 p-6 sm:p-8">
            <div>
              <h2 className="text-xl font-semibold text-ink">Your detected skills</h2>
              <p className="mt-1 text-sm text-graphite">
                {user?.resume_file
                  ? `Extracted automatically from ${user.resume_file}.`
                  : "Upload a resume to unlock instant job match scores, ATS tailoring, and tailored application kits."}
              </p>

              {user?.resume_skills && user.resume_skills.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {user.resume_skills.map((skill) => (
                    <span key={skill} className="chip">
                      <Check size={12} /> {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-dashed border-line bg-paper p-6 text-center text-sm text-graphite">
                  No skills extracted yet.
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 border-t border-line pt-5">
              <Link to="/jobs" className="btn btn-primary btn-sm">
                Find matching jobs <ArrowRight size={14} />
              </Link>
              <Link to="/profile" className="btn btn-secondary btn-sm">
                Edit profile
              </Link>
            </div>
          </div>
        </div>

        {/* All Modules Grid */}
        <section className="mt-14">
          <h2 className="text-2xl font-semibold text-ink">Everything in your workspace</h2>
          <p className="mt-1 text-sm text-graphite">
            Seamlessly jump between PrepMate AI tools and Career Elevate practice modules.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WORKSPACE_MODULES.map(({ icon: Icon, title, desc, to }) => (
              <Link key={to} to={to} className="card card-hover group flex flex-col gap-4 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-white">
                  <Icon size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-ink">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-graphite">{desc}</p>
                </div>
                <div className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-ink">
                  Open <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
