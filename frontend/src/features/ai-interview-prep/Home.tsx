import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Bot, Code2, FileText, Mic, Sparkles } from "lucide-react";

const MODES = [
  {
    icon: Code2,
    title: "Multi-Mode AI Interview",
    desc: "Technical, Behavioral, System Design, Coding, Debugging, and Code Review — with Monaco editor, voice input, and detailed AI rubrics.",
    to: "/ai-interview-prep/text-interview",
    cta: "Start session",
    tag: "Includes Coding & Debugging",
  },
  {
    icon: Mic,
    title: "Scored Mock Interview",
    desc: "Resumable, MongoDB-saved mock interviews personalised to your uploaded PDF resume and target job description. Answer by voice or text.",
    to: "/mock-interview",
    cta: "Start mock interview",
    tag: "Saved to history",
  },
  {
    icon: Bot,
    title: "AI Career Coach",
    desc: "Interactive coach connected to the unified backend. Get STAR frameworks, revision roadmaps, and resume-tailored advice in real time.",
    to: "/ai-interview-prep/ai-coach",
    cta: "Chat with coach",
    tag: "Resume-aware AI",
  },
  {
    icon: BookOpen,
    title: "Curated Question Bank",
    desc: "Browse categorized interview questions across technical, behavioral, and role-specific topics to sharpen weak areas before interview day.",
    to: "/ai-interview-prep/question-bank",
    cta: "Browse questions",
    tag: "Practice anytime",
  },
];

const Home: React.FC = () => {
  return (
    <div className="min-h-screen bg-paper">
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        <div className="max-w-3xl">
          <span className="chip chip-ink mb-4">
            <Sparkles size={12} /> Unified AI Interview Suite
          </span>
          <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl md:text-6xl">
            Practice every interview format in one place.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-graphite">
            Combines PrepMate AI&apos;s resume-personalised, resumable mock interviews with Career Elevate&apos;s multi-mode technical, coding, debugging, and coaching suite — all powered securely by our unified FastAPI backend.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {MODES.map(({ icon: Icon, title, desc, to, cta, tag }) => (
            <Link
              key={to}
              to={to}
              className="card card-hover group flex flex-col gap-5 p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-white">
                  <Icon size={22} />
                </div>
                <span className="chip">{tag}</span>
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-ink">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-graphite">{desc}</p>
              </div>
              <div className="mt-auto inline-flex items-center gap-2 text-sm font-medium text-ink">
                <span>{cta}</span>
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-12 card flex flex-wrap items-center justify-between gap-4 bg-ink p-8 text-white">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10">
              <FileText size={22} />
            </div>
            <div>
              <h3 className="text-xl font-semibold">Need a tailored 7-day plan first?</h3>
              <p className="text-sm text-white/70">
                Upload your resume on the Dashboard to unlock personalised questions and skill-gap insights.
              </p>
            </div>
          </div>
          <Link to="/dashboard" className="btn bg-white text-ink hover:bg-neutral-200">
            Go to Dashboard <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
