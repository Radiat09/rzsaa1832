import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ShieldCheck, ChevronDown } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

const primaryNav = [
  { to: "/about", label: "About" },
  { to: "/directory", label: "Directory" },
  { to: "/committee", label: "Committee" },
  { to: "/elections", label: "Elections" },
  { to: "/transparency", label: "Transparency" },
  { to: "/events", label: "Events" },
];

const moreNav = [
  { to: "/feed", label: "Community Feed" },
  { to: "/gallery", label: "Media Gallery" },
  { to: "/news", label: "News" },
  { to: "/campaigns", label: "Donation Campaigns" },
  { to: "/jobs", label: "Jobs & Mentorship" },
  { to: "/resources", label: "Files & Resources" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const { user, isAuthenticated, hasRole } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 navy-panel">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-gold/60 bg-gold/10">
            <span className="font-display text-lg font-bold text-gold">RZS</span>
          </span>
          <span className="leading-tight">
            <span className="block font-display text-base font-semibold tracking-tight text-navy-foreground sm:text-lg">
              Rangpur Zilla School
            </span>
            <span className="block text-[0.68rem] uppercase tracking-[0.22em] text-gold">
              Alumni Association
            </span>
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-1 lg:flex">
          {primaryNav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-sm px-3 py-2 text-sm font-medium text-navy-foreground/80 transition-colors hover:bg-white/8 hover:text-gold"
              activeProps={{ className: "text-gold bg-white/10" }}
            >
              {item.label}
            </Link>
          ))}
          <div
            className="relative"
            onMouseEnter={() => setMoreOpen(true)}
            onMouseLeave={() => setMoreOpen(false)}
          >
            <button className="flex items-center gap-1 rounded-sm px-3 py-2 text-sm font-medium text-navy-foreground/80 transition-colors hover:text-gold">
              More <ChevronDown className="size-3.5" />
            </button>
            <AnimatePresence>
              {moreOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 w-56 overflow-hidden rounded-md border border-border bg-popover p-1 shadow-lg"
                >
                  {moreNav.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="block rounded-sm px-3 py-2 text-sm text-popover-foreground hover:bg-secondary"
                    >
                      {item.label}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-3">
          {isAuthenticated ? (
            <>
              {hasRole("moderator", "committee_admin", "super_admin") && (
                <Button asChild variant="ghost" size="sm" className="hidden text-gold hover:text-gold sm:inline-flex">
                  <Link to="/admin">
                    <ShieldCheck className="size-4" /> Admin
                  </Link>
                </Button>
              )}
              <Button asChild size="sm" variant="secondary">
                <Link to="/member">{user?.fullName.split(" ")[0] ?? "Dashboard"}</Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden text-navy-foreground hover:text-gold sm:inline-flex">
                <Link to="/login">Sign in</Link>
              </Button>
              <Button asChild size="sm" className="bg-gold text-gold-foreground hover:bg-gold-soft">
                <Link to="/register">Become a member</Link>
              </Button>
            </>
          )}
          <button
            className="rounded-sm p-2 text-navy-foreground lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-white/10 lg:hidden"
          >
            <div className="grid grid-cols-2 gap-1 px-4 py-3">
              {[...primaryNav, ...moreNav].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="rounded-sm px-3 py-2.5 text-sm text-navy-foreground/85 hover:bg-white/8 hover:text-gold"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
