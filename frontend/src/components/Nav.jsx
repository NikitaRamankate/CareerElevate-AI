import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu, Moon, Sun, User, X } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

const LINKS = [
  ["/dashboard", "Dashboard"],
  ["/jobs", "Jobs"],
  ["/applied-jobs", "Tracker"],
  ["/ai-interview-prep", "Interviews"],
  ["/company-prep", "Company Prep"],
  ["/learning-resources", "Resources"],
  ["/prep-history", "History"],
];

const pill = ({ isActive }) =>
  `shrink-0 rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
    isActive ? "bg-ink text-white" : "text-graphite hover:bg-neutral-100 hover:text-ink"
  }`;

function Nav() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link to={isLoggedIn ? "/dashboard" : "/"} className="flex shrink-0 items-center gap-2 font-display text-lg font-semibold text-ink">
          <img src="/logo.svg" alt="" className="h-6 w-6 invert" />
          <span>CareerElevate</span>
        </Link>

        <nav className="hidden flex-1 items-center gap-1 overflow-x-auto lg:flex">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} className={pill}>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto hidden shrink-0 items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title={dark ? "Light mode" : "Dark mode"}
            className="btn btn-ghost btn-sm h-9 w-9 p-0"
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          {isLoggedIn ? (
            <>
              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink"
                  }`
                }
              >
                <User size={13} />
                <span className="max-w-[110px] truncate">{user?.name || "Profile"}</span>
              </NavLink>
              <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm" title="Log out">
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get started</Link>
            </>
          )}
        </div>

        <div className="ml-auto flex items-center gap-1 lg:hidden">
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="btn btn-ghost btn-sm h-10 w-10 p-0"
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="btn btn-ghost btn-sm h-10 w-10 p-0"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <>
          <div className="fixed inset-0 top-16 bg-black/20 lg:hidden" onClick={() => setOpen(false)} />
          <nav className="dialog absolute inset-x-0 top-full border-b border-line bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
            <div className="flex flex-col gap-1">
              {LINKS.map(([to, label]) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => `${pill({ isActive })} px-4 py-3 text-base`}
                >
                  {label}
                </NavLink>
              ))}
              {isLoggedIn && (
                <NavLink
                  to="/profile"
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => `${pill({ isActive })} px-4 py-3 text-base`}
                >
                  Profile
                </NavLink>
              )}
            </div>
            {isLoggedIn ? (
              <button type="button" onClick={handleLogout} className="btn btn-secondary mt-4 w-full">
                <LogOut size={16} /> Log out
              </button>
            ) : (
              <div className="mt-4 flex gap-2">
                <Link to="/login" onClick={() => setOpen(false)} className="btn btn-secondary flex-1">Sign in</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="btn btn-primary flex-1">Get started</Link>
              </div>
            )}
          </nav>
        </>
      )}
    </header>
  );
}

export default Nav;
