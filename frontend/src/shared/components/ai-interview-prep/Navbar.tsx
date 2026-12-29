import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, BookOpen, Bot, FileText, Home, Info, Menu, Mic, X } from "lucide-react";

const Navbar: React.FC = () => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { path: "/ai-interview-prep", label: "Overview", icon: Home },
    { path: "/ai-interview-prep/text-interview", label: "AI Interview", icon: FileText },
    { path: "/ai-interview-prep/ai-coach", label: "AI Coach", icon: Bot },
    { path: "/ai-interview-prep/question-bank", label: "Question Bank", icon: BookOpen },
    { path: "/ai-interview-prep/voice-interview", label: "Voice Mode", icon: Mic },
    { path: "/ai-interview-prep/about", label: "About", icon: Info },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-graphite hover:text-ink transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Link>
            <div className="hidden h-5 w-px bg-line md:block" />
            <Link to="/ai-interview-prep" className="font-display text-lg font-semibold text-ink whitespace-nowrap">
              AI Interview Suite
            </Link>
          </div>

          <div className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-ink text-white"
                      : "text-graphite hover:bg-neutral-100 hover:text-ink"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="rounded-lg p-2 text-graphite hover:bg-neutral-100 hover:text-ink md:hidden"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {isMobileMenuOpen && (
          <div className="space-y-1 border-t border-line py-3 md:hidden">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive ? "bg-ink text-white" : "text-graphite hover:bg-neutral-100 hover:text-ink"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
