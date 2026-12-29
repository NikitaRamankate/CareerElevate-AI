import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import API, { apiError } from "../api";
import Nav from "../components/Nav";
import TailorModal from "../components/TailorModal";
import ApplicationKitModal from "../components/ApplicationKitModal";
import {
  BellPlus,
  BellRing,
  ExternalLink,
  CheckCircle2,
  MapPin,
  Building2,
  Clock,
  FileSignature,
  Search,
  Wand2,
  Check,
  Plus,
  X,
  Info,
  Globe,
} from "lucide-react";
import Reveal from "../components/Reveal";
import { useToast } from "../components/toast-context";
import { useAuth } from "../contexts/AuthContext";

const QUICK_ROLES = [
  "Frontend Developer",
  "Full Stack Developer",
  "MERN Stack Developer",
  "Backend Developer",
  "Data Analyst",
  "Software Engineer",
];

const QUICK_LOCATIONS = ["Remote", "India", "Bangalore", "Mumbai", "Hyderabad", "Pune"];

function matchColor(score) {
  if (score >= 70) return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (score >= 40) return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-red-50 text-red-700 border-red-200";
}

function JobCard({ job, index, applied, onApply, onTailor, onPrepare, canTailor }) {
  const match = job.match;

  return (
    <Reveal as="article" index={Math.min(index % 3, 2)} className="job-card card card-hover">
      <div className="job-card-header">
        <div className="job-card-icon">
          <Building2 size={18} />
        </div>
        <div className="job-card-meta flex-1">
          <h3 className="job-card-title">{job.title || "Untitled"}</h3>
          <p className="job-card-company">{job.company || "Company"}</p>
        </div>
        {match && (
          <span
            title="How many of this job's skills are on your resume"
            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${matchColor(match.score)}`}
          >
            {match.score}% match
          </span>
        )}
      </div>

      <div className="job-card-details">
        {job.location && (
          <span className="chip">
            <MapPin size={12} />
            {job.location}
          </span>
        )}
        {job.type && (
          <span className="chip">
            <Clock size={12} />
            {job.type}
          </span>
        )}
        {job.source_board && (
          <span className="chip bg-neutral-50 text-mute">
            <Globe size={11} />
            {job.source_board}
          </span>
        )}
      </div>

      {job.description && (
        <p className="job-card-desc">
          {job.description.length > 170
            ? `${job.description.slice(0, 170)}...`
            : job.description}
        </p>
      )}

      {match && (match.matched.length > 0 || match.missing.length > 0) && (
        <div className="flex flex-wrap gap-1.5">
          {match.matched.slice(0, 5).map((s) => (
            <span key={s} className="chip border-ink text-ink">
              <Check size={11} /> {s}
            </span>
          ))}
          {match.missing.slice(0, 4).map((s) => (
            <span key={s} className="chip border-dashed text-mute">
              <Plus size={11} /> {s}
            </span>
          ))}
        </div>
      )}

      <div className="job-card-actions">
        {job.apply_link ? (
          <a
            href={job.apply_link}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
          >
            Apply <ExternalLink size={14} />
          </a>
        ) : (
          <span className="btn btn-sm cursor-default bg-neutral-100 text-mute">No link</span>
        )}
        <button
          type="button"
          disabled={Boolean(applied)}
          onClick={() => onApply(job)}
          className={`btn btn-sm ${applied ? "bg-neutral-100 text-graphite" : "btn-secondary"}`}
        >
          <CheckCircle2 size={14} />
          {applied ? (applied === "shortlisted" ? "Shortlisted" : "Tracked") : "Mark"}
        </button>
        {canTailor && job.description && (
          <button type="button" onClick={() => onTailor(job)} className="btn btn-secondary btn-sm">
            <Wand2 size={14} />
            Tailor
          </button>
        )}
        {canTailor && (
          <button type="button" onClick={() => onPrepare(job)} className="btn btn-secondary btn-sm">
            <FileSignature size={14} />
            Prepare
          </button>
        )}
      </div>
    </Reveal>
  );
}

function JobSkeleton() {
  return (
    <div className="job-card job-card-skeleton card">
      <div className="skeleton skel-line skel-title" />
      <div className="skeleton skel-line skel-company" />
      <div className="skeleton skel-line skel-desc" />
      <div className="skeleton skel-line skel-desc-short" />
      <div className="job-card-actions">
        <div className="skeleton skel-btn" />
        <div className="skeleton skel-btn" />
      </div>
    </div>
  );
}

export default function Jobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("Remote");
  const [loading, setLoading] = useState(false);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [error, setError] = useState(null);
  const [warning, setWarning] = useState(null);
  const [source, setSource] = useState(null);
  const [hasResume, setHasResume] = useState(null);
  const [tailorJob, setTailorJob] = useState(null);
  const [kitJob, setKitJob] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [minScore, setMinScore] = useState(60);
  const [searched, setSearched] = useState(null);
  const [searchHistory, setSearchHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("job-search-history") || "[]");
    } catch {
      return [];
    }
  });
  const [sortBy, setSortBy] = useState("match");
  const [typeFilter, setTypeFilter] = useState("all");
  const [visibleCount, setVisibleCount] = useState(12);
  const autoRanRef = useRef(false);
  const toast = useToast();

  useEffect(() => {
    API.get("/jobs/applied")
      .then((res) => setAppliedJobs(res.data.applied_jobs || []))
      .catch(() => {});
    API.get("/jobs/alerts")
      .then((res) => setAlerts(res.data.alerts || []))
      .catch(() => {});
  }, []);

  const fetchJobs = useCallback(
    async (overrideQuery, overrideLocation) => {
      const q = (overrideQuery ?? query).trim();
      const loc = (overrideLocation ?? location).trim() || "Remote";
      if (!q) {
        setError("Enter a job role to search (e.g. Frontend Developer).");
        return;
      }
      setQuery(q);
      setLocation(loc);
      setError(null);
      setWarning(null);
      setLoading(true);
      try {
        const res = await API.get("/jobs/search", { params: { query: q, location: loc } });
        setJobs(res.data.jobs || []);
        setHasResume(res.data.has_resume);
        setSource(res.data.source || null);
        setWarning(res.data.warning || null);
        setSearched({ query: q, location: loc });
        setVisibleCount(12);
        setSearchHistory((prev) => {
          const entry = { query: q, location: loc };
          const next = [
            entry,
            ...prev.filter(
              (h) =>
                h.query.toLowerCase() !== q.toLowerCase() ||
                h.location.toLowerCase() !== loc.toLowerCase()
            ),
          ].slice(0, 6);
          localStorage.setItem("job-search-history", JSON.stringify(next));
          return next;
        });
      } catch (err) {
        setError(apiError(err, "Failed to fetch jobs. Please try again."));
      } finally {
        setLoading(false);
      }
    },
    [query, location]
  );

  // Auto-load live results on first visit using the user's target role (or Software Developer)
  useEffect(() => {
    if (autoRanRef.current) return;
    autoRanRef.current = true;
    const defaultRole = user?.target_role?.trim() || "Software Developer";
    const defaultLoc = user?.location?.trim() || "Remote";
    fetchJobs(defaultRole, defaultLoc);
  }, [user, fetchJobs]);

  const sortedJobs = useMemo(() => {
    const filtered = jobs.filter((job) => {
      if (typeFilter === "all") return true;
      const t = `${job.type || ""} ${job.location || ""} ${job.title || ""}`.toLowerCase();
      if (typeFilter === "remote") return t.includes("remote") || t.includes("worldwide");
      if (typeFilter === "full") return t.includes("full");
      if (typeFilter === "intern") return t.includes("intern");
      if (typeFilter === "contract") return t.includes("contract") || t.includes("part");
      return true;
    });
    if (sortBy === "match") {
      filtered.sort((a, b) => (b.match?.score ?? -1) - (a.match?.score ?? -1));
    } else if (sortBy === "company") {
      filtered.sort((a, b) => (a.company || "").localeCompare(b.company || ""));
    }
    return filtered;
  }, [jobs, sortBy, typeFilter]);

  const displayedJobs = sortedJobs.slice(0, visibleCount);

  const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
  const hasAlert =
    searched && alerts.some((a) => same(a.query, searched.query) && same(a.location, searched.location));

  const addAlert = async () => {
    try {
      const res = await API.post("/jobs/alerts", { ...searched, min_score: Number(minScore) });
      setAlerts((prev) => [...prev, res.data.alert]);
      toast.success(`Alert saved (${minScore}%+ match). New matches will land in your tracker every morning.`);
    } catch (err) {
      toast.error(apiError(err, "Could not save the alert."));
    }
  };

  const removeAlert = async (alert) => {
    const previous = alerts;
    setAlerts((prev) => prev.filter((a) => a.id !== alert.id));
    try {
      await API.delete(`/jobs/alerts/${alert.id}`);
      toast.success("Alert deleted");
    } catch {
      setAlerts(previous);
      toast.error("Could not delete the alert.");
    }
  };

  const markAsApplied = async (job) => {
    try {
      const res = await API.post("/jobs/applied", {
        title: job.title,
        company: job.company,
        location: job.location,
        apply_link: job.apply_link,
        description: job.description,
        match_score: job.match?.score ?? null,
      });
      setAppliedJobs((prev) => [res.data.job, ...prev]);
      toast.success("Added to your tracker");
    } catch {
      toast.error("Could not add this job to your tracker.");
    }
  };

  const trackedStatus = (job) =>
    appliedJobs.find(
      (a) => a.title === job.title && a.company === job.company && a.location === job.location
    )?.status;

  return (
    <div className="min-h-[100dvh]">
      <Nav />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16">
        <section className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-semibold md:text-5xl">Find jobs</h1>
            <p className="mt-3 text-lg text-graphite">
              Search by role and location. Each result is scored against your resume skills.
            </p>
          </div>
          {searched && !loading && sortedJobs.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="chip">
                {sortedJobs.length} live listing{sortedJobs.length === 1 ? "" : "s"}
              </span>
              <select
                aria-label="Filter by job type"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setVisibleCount(12);
                }}
                className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink"
              >
                <option value="all">All types</option>
                <option value="remote">Remote</option>
                <option value="full">Full-time</option>
                <option value="intern">Internship</option>
                <option value="contract">Contract / Part-time</option>
              </select>
              <select
                aria-label="Sort jobs"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink"
              >
                <option value="match">Sort: Best match</option>
                <option value="company">Sort: Company A–Z</option>
                <option value="default">Sort: Relevance</option>
              </select>
            </div>
          )}
        </section>

        <form
          className="search-bar"
          onSubmit={(e) => {
            e.preventDefault();
            fetchJobs();
          }}
        >
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Job role, e.g. Frontend Developer"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <input
            type="text"
            className="search-separator"
            placeholder="Location, e.g. Remote or Bangalore"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        {/* Quick filters */}
        <div className="mb-6 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-mute">Roles:</span>
            {QUICK_ROLES.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => fetchJobs(role, location || "Remote")}
                className={`chip cursor-pointer transition-colors ${
                  query.trim().toLowerCase() === role.toLowerCase()
                    ? "chip-ink"
                    : "hover:border-ink hover:text-ink"
                }`}
              >
                {role}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-mute">Location:</span>
            {QUICK_LOCATIONS.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => fetchJobs(query || "Software Developer", loc)}
                className={`chip cursor-pointer transition-colors ${
                  location.trim().toLowerCase() === loc.toLowerCase()
                    ? "chip-ink"
                    : "hover:border-ink hover:text-ink"
                }`}
              >
                {loc}
              </button>
            ))}
          </div>
          {searchHistory.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-mute">Recent:</span>
              {searchHistory.map((h) => (
                <button
                  key={`${h.query}-${h.location}`}
                  type="button"
                  onClick={() => fetchJobs(h.query, h.location)}
                  className="chip cursor-pointer transition-colors hover:border-ink hover:text-ink"
                >
                  <Clock size={11} /> {h.query} · {h.location}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setSearchHistory([]);
                  localStorage.removeItem("job-search-history");
                }}
                className="text-mute underline-offset-2 hover:text-ink hover:underline"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {error && <p className="jobs-error">{error}</p>}

        {warning && !loading && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-sm text-amber-900">
            <Info size={18} className="mt-0.5 shrink-0" />
            <div className="space-y-1">
              <p className="font-medium">
                {source === "public_fallback"
                  ? "Using live public job boards (Remotive & Arbeitnow)"
                  : "Job source notice"}
              </p>
              <p className="text-xs leading-relaxed text-amber-800">{warning}</p>
            </div>
          </div>
        )}

        {(alerts.length > 0 || searched) && (
          <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
            {alerts.length > 0 && (
              <span className="mr-1 flex items-center gap-1.5 font-medium">
                <BellRing size={15} /> Daily alerts
              </span>
            )}
            {alerts.map((a) => (
              <span key={a.id} className="chip py-1 pr-1 text-ink">
                {a.query}, {a.location} ({a.min_score ?? 60}%+)
                <button
                  type="button"
                  aria-label={`Delete alert for ${a.query}`}
                  onClick={() => removeAlert(a)}
                  className="rounded-full p-0.5 text-mute transition-colors hover:bg-neutral-100 hover:text-ink"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
            {searched && !hasAlert && alerts.length < 3 && (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Minimum match score"
                  value={minScore}
                  onChange={(e) => setMinScore(Number(e.target.value))}
                  className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink"
                >
                  <option value={40}>40%+ match</option>
                  <option value={60}>60%+ match</option>
                  <option value={75}>75%+ match</option>
                  <option value={85}>85%+ match</option>
                </select>
                <button type="button" onClick={addAlert} className="btn btn-secondary btn-sm">
                  <BellPlus size={14} />
                  Alert me daily
                </button>
              </div>
            )}
          </div>
        )}

        {hasResume === false && sortedJobs.length > 0 && (
          <p className="mb-6 rounded-xl bg-neutral-100 px-4 py-3 text-sm text-graphite">
            <Link to="/dashboard" className="font-semibold text-ink underline underline-offset-4">
              Upload your resume
            </Link>{" "}
            to see your match score for each job, tailor your resume, and generate application kits.
          </p>
        )}

        <div className="jobs-grid">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => <JobSkeleton key={i} />)
          ) : displayedJobs.length > 0 ? (
            displayedJobs.map((job, i) => (
              <JobCard
                key={`${job.id || job.company}-${job.title}-${i}`}
                job={job}
                index={i}
                applied={trackedStatus(job)}
                onApply={markAsApplied}
                onTailor={setTailorJob}
                onPrepare={setKitJob}
                canTailor={hasResume}
              />
            ))
          ) : (
            <div className="jobs-empty">
              <p>No jobs found for that search.</p>
              <p>Try a broader role like &quot;Software Developer&quot; or switch location to &quot;Remote&quot;.</p>
            </div>
          )}
        </div>

        {!loading && sortedJobs.length > visibleCount && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 12)}
              className="btn btn-secondary"
            >
              Show more ({sortedJobs.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </main>

      {tailorJob && <TailorModal job={tailorJob} onClose={() => setTailorJob(null)} />}
      {kitJob && <ApplicationKitModal job={kitJob} onClose={() => setKitJob(null)} />}
    </div>
  );
}
