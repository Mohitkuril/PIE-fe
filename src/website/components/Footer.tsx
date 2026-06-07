import pielogo from "../assets/pielogo.svg";

const cols = [
  {
    title: "Product",
    links: ["Dimensions", "Compare", "Team", "Pricing", "Changelog"],
  },
  {
    title: "Solutions",
    links: ["Tech & Startups", "Recruitment Agencies", "In-house HR", "Enterprise"],
  },
  {
    title: "Company",
    links: ["About", "Customers", "Careers", "Contact"],
  },
  {
    title: "Resources",
    links: ["Docs", "API", "Security", "Privacy", "Terms"],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-[hsl(var(--border))] bg-[hsl(var(--background))]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <img src={pielogo} alt="PIE Hire" className="h-9 w-9 rounded-md" />
              <div className="flex flex-col leading-none">
                <span className="text-base font-semibold tracking-tight">PIE Hire</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[hsl(var(--muted-foreground))]">
                  hiring intelligence
                </span>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm text-[hsl(var(--muted-foreground))]">
              Six-dimension candidate intelligence for modern hiring teams. Built
              for recruiters, engineering managers, and TA leaders who care about
              evidence.
            </p>
          </div>

          {cols.map((c) => (
            <div key={c.title}>
              <div className="font-mono text-[11px] uppercase tracking-widest text-[hsl(var(--muted-foreground))]">
                {c.title}
              </div>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l}>
                    <a
                      href="#"
                      className="text-sm text-[hsl(var(--foreground))] opacity-80 transition-opacity hover:opacity-100"
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[hsl(var(--border))] pt-8 sm:flex-row sm:items-center">
          <p className="font-mono text-xs text-[hsl(var(--muted-foreground))]">
            © {new Date().getFullYear()} PIE Hire · All rights reserved
          </p>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Made for hiring teams who refuse to guess.
          </p>
        </div>
      </div>
    </footer>
  );
}
