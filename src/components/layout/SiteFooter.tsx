import { Link } from "@tanstack/react-router";

const columns = [
  {
    title: "Association",
    links: [
      { to: "/about", label: "About & History" },
      { to: "/committee", label: "Executive Committee" },
      { to: "/elections", label: "Elections" },
      { to: "/transparency", label: "Financial Transparency" },
    ],
  },
  {
    title: "Community",
    links: [
      { to: "/directory", label: "Alumni Directory" },
      { to: "/feed", label: "Discussion Feed" },
      { to: "/gallery", label: "Media Gallery" },
      { to: "/jobs", label: "Jobs & Mentorship" },
    ],
  },
  {
    title: "Get involved",
    links: [
      { to: "/register", label: "Become a member" },
      { to: "/campaigns", label: "Donate to a campaign" },
      { to: "/events", label: "Upcoming events" },
      { to: "/resources", label: "Files & Resources" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="navy-panel mt-24 border-t border-white/10">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <p className="font-display text-xl font-semibold text-navy-foreground">
            Rangpur Zilla School
          </p>
          <p className="text-xs uppercase tracking-[0.24em] text-gold">Alumni Association</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-navy-foreground/70">
            Established to keep the bond between the school and its former students alive — through
            scholarships, welfare, and an association that publishes every taka it handles.
          </p>
          <p className="mt-4 text-sm text-navy-foreground/60">
            Station Road, Rangpur 5400, Bangladesh
            <br />
            info@rzsalumni.org
          </p>
        </div>

        {columns.map((column) => (
          <div key={column.title}>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold">
              {column.title}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-navy-foreground/75 transition-colors hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-navy-foreground/55 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Rangpur Zilla School Alumni Association.</p>
          <p>Accounts published quarterly · Registered under the Societies Registration Act</p>
        </div>
      </div>
    </footer>
  );
}
