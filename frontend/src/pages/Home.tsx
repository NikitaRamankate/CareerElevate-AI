import { Link } from "react-router-dom";
import {
  ArrowRight,
  BellRing,
  BookOpen,
  Briefcase,
  Building2,
  Check,
  Code2,
  FileText,
  Kanban,
  Mic,
  Sparkles,
} from "lucide-react";
import Reveal from "../components/Reveal";
import Footer from "../shared/components/Footer";
import { useAuth } from "../contexts/AuthContext";

const HEADLINE = "Everything between your resume and the offer letter.";

const MODULES = [
  {
    icon: FileText,
    title: "7-Day Prep Guide & Resume Tailoring",
    desc: "Upload a PDF resume and job description for instant skill gaps, a day-by-day study plan, ATS keyword tailoring, cover letters, and recruiter messages.",
    to: "/dashboard",
  },
  {
    icon: Mic,
    title: "AI Interview Suite",
    desc: "Practice technical, behavioral, HR, system design, coding, debugging, and code review interviews — plus resumable voice mock sessions and an AI Career Coach.",
    to: "/ai-interview-prep",
  },
  {
    icon: Building2,
    title: "Company-Wise Prep",
    desc: "Explore hiring processes, interview rounds, salary ranges, side-by-side company comparisons, mock tests, and daily practice challenges.",
    to: "/company-prep",
  },
  {
    icon: Code2,
    title: "Coding Practice Lab",
    desc: "Solve DSA problems right in a Monaco editor with C++, Java, and Python execution via JDoodle plus AI test-case validation.",
    to: "/company-prep/coding-practice",
  },
  {
    icon: Briefcase,
    title: "Live Job Finder & Daily Alerts",
    desc: "Search real job openings scored against your resume skills with rule-based matching and morning email digests that auto-shortlist top matches.",
    to: "/jobs",
  },
  {
    icon: Kanban,
    title: "Application Tracker",
    desc: "Manage every application from Shortlisted through Applied, Online Test, Interview, and Offer with notes, interview reminders, and saved application kits.",
    to: "/applied-jobs",
  },
];

const STEPS = [
  ["Create your account & upload your resume", "PDF parsing extracts your skills automatically and stores them securely for matching and AI personalisation."],
  ["Generate a 7-day preparation guide", "Compare your resume against any job description to get skill gaps, likely questions, and curated resources."],
  ["Drill companies, coding & mock interviews", "Use the Monaco coding lab, company-wise mock tests, AI Career Coach, and scored voice/text interviews."],
  ["Find matching jobs & apply in minutes", "Generate tailored ATS bullet rewrites, cover letters, and recruiter messages in a single click."],
  ["Track every stage through to the offer", "Move roles across your tracker board with automated interview and follow-up email reminders."],
];

export default function Home() {
  const { isLoggedIn } = useAuth();

  return (
    <div className="overflow-x-clip bg-paper text-ink">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-line/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold">
            <img src="/logo.svg" alt="" className="h-6 w-6 invert" />
            <span>CareerElevate AI</span>
          </Link>
          <nav className="hidden gap-7 text-sm text-graphite md:flex">
            <a href="#modules" className="transition-colors hover:text-ink">Platform</a>
            <a href="#how-it-works" className="transition-colors hover:text-ink">How it works</a>
            <Link to="/company-prep" className="transition-colors hover:text-ink">Companies</Link>
            <Link to="/learning-resources" className="transition-colors hover:text-ink">Resources</Link>
          </nav>
          <div className="flex gap-2">
            {isLoggedIn ? (
              <Link to="/dashboard" className="btn btn-primary btn-sm">
                Open workspace <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Get started</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:py-16">
        <div>
          <span className="chip chip-ink mb-6 page-enter">
            <Sparkles size={12} /> Career Elevate × PrepMate AI — Unified Platform
          </span>
          <h1 className="text-5xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-7xl">
            {HEADLINE.split(" ").map((word, i) => (
              <span key={i} className="rise-line mr-[0.22em]">
                <span style={{ "--i": i } as React.CSSProperties}>{word}</span>
              </span>
            ))}
          </h1>
          <p
            className="page-enter mt-7 max-w-xl text-lg leading-relaxed text-graphite"
            style={{ animationDelay: "400ms" }}
          >
            One fullstack placement platform uniting AI resume prep, job matching, application tracking, multi-mode mock interviews, company-wise prep, a Monaco coding lab, and curated learning resources.
          </p>
          <div className="page-enter mt-9 flex flex-wrap gap-3" style={{ animationDelay: "520ms" }}>
            <Link to={isLoggedIn ? "/dashboard" : "/register"} className="btn btn-primary btn-lg">
              {isLoggedIn ? "Go to Dashboard" : "Create free account"} <ArrowRight size={18} />
            </Link>
            <Link to="/company-prep" className="btn btn-secondary btn-lg">
              Explore Company Prep
            </Link>
          </div>
        </div>

        <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-neutral-200 lg:aspect-[4/5]">
          <div className="settle h-full w-full">
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=75"
              alt="Students preparing together for software placements"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Bento Highlight Strip */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-4 md:grid-cols-6">
          <Reveal className="flex flex-col justify-between gap-8 rounded-[20px] bg-ink p-8 text-white md:col-span-4 md:p-10">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-semibold">AI Mock Interviews &amp; Coach</h3>
              <Mic size={22} className="text-white/60" />
            </div>
            <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-end">
              <p className="font-display text-7xl font-semibold leading-none md:text-8xl">
                8<span className="text-3xl text-white/50">/10</span>
              </p>
              <p className="max-w-md text-white/70">
                Multi-provider AI fallback chain (Groq, OpenRouter, Gemini) keeps mock interviews, coaching, tailoring, and coding checks fast and reliable with zero exposed browser keys.
              </p>
            </div>
          </Reveal>

          <Reveal index={1} className="card flex flex-col gap-5 p-8 md:col-span-2">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-semibold">Job Matching</h3>
              <BellRing size={20} className="text-graphite" />
            </div>
            <p className="text-sm text-graphite">
              Rule-based 100+ skill scoring with daily auto-shortlisting email digests.
            </p>
            <div className="mt-auto flex flex-wrap gap-2">
              <span className="chip chip-ink">82% match</span>
              <span className="chip"><Check size={12} /> React</span>
              <span className="chip"><Check size={12} /> FastAPI</span>
              <span className="chip"><Check size={12} /> MongoDB</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Complete Modules Grid */}
      <section id="modules" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28">
        <Reveal as="h2" className="max-w-2xl text-4xl font-semibold leading-[1.05] md:text-5xl">
          Six integrated modules. One account.
        </Reveal>
        <p className="mt-4 max-w-xl text-graphite">
          Every feature from both Career Elevate and PrepMate AI lives under a single navigation bar and MongoDB backend.
        </p>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map(({ icon: Icon, title, desc, to }, idx) => (
            <Reveal key={title} index={idx}>
              <Link to={to} className="card card-hover group flex h-full flex-col gap-5 p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-white">
                  <Icon size={22} />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-graphite">{desc}</p>
                </div>
                <div className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-ink">
                  Explore <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-line bg-white py-20 md:py-28">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <Reveal as="h2" className="text-4xl font-semibold md:text-5xl">
            How it works
          </Reveal>
          <ol className="mt-12 divide-y divide-line">
            {STEPS.map(([title, desc], i) => (
              <Reveal key={title} index={i} className="grid gap-3 py-7 sm:grid-cols-[80px_1fr] sm:items-baseline">
                <span className="font-display text-2xl font-semibold text-mute">
                  0{i + 1}
                </span>
                <div>
                  <h3 className="text-xl font-semibold text-ink">{title}</h3>
                  <p className="mt-1.5 text-graphite">{desc}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28">
        <div className="rounded-[24px] bg-ink px-8 py-16 text-center text-white sm:px-14">
          <BookOpen className="mx-auto mb-5 h-9 w-9 text-white/70" />
          <h2 className="mx-auto max-w-2xl text-4xl font-semibold leading-tight md:text-5xl">
            Ready to land your next offer?
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-white/70">
            Jump straight into your unified career workspace — resume prep, company drills, coding lab, AI interviews, and live job tracking.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to={isLoggedIn ? "/dashboard" : "/register"} className="btn btn-lg bg-white text-ink hover:bg-neutral-200">
              {isLoggedIn ? "Open Dashboard" : "Create free account"}
            </Link>
            <Link to="/learning-resources" className="btn btn-lg border border-white/25 text-white hover:bg-white/10">
              Browse resources
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
