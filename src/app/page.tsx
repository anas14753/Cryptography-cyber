import Link from "next/link";

const eras = [
  {
    year: "2006",
    title: "Encoding Node",
    color: "var(--era-2006)",
    description:
      "The analog dawn. Where hand-written encoding, early web ciphers, and the first shared secrets were etched into the timeline.",
  },
  {
    year: "2026",
    title: "Classical Cipher Node",
    color: "var(--era-2026)",
    description:
      "The present exhibit. Classical ciphers meet modern adversaries — substitution, transposition, and the art of hiding in plain sight.",
  },
  {
    year: "2046",
    title: "Cryptographic Integrity Core",
    color: "var(--era-2046)",
    description:
      "The sealed future. A quantum-era archive whose integrity core holds the final Humanity record behind layered cryptography.",
  },
];

const timeline = [
  { year: "2006", label: "Origin", color: "var(--era-2006)" },
  { year: "2026", label: "Present", color: "var(--era-2026)" },
  { year: "2046", label: "Future", color: "var(--era-2046)" },
];

export default function Home() {
  return (
    <div className="museum-grid-bg flex flex-1 flex-col">
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:py-16">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-2xl border border-[var(--museum-border)] bg-[var(--museum-surface)] p-6 shadow-[0_0_60px_-20px_rgba(56,189,248,0.35)] sm:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[var(--era-2006)] opacity-10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[var(--era-2046)] opacity-10 blur-3xl" />

          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--museum-border)] bg-[var(--museum-surface-2)] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--era-2006)]">
            Humanity Evolution Museum
          </span>

          <h1 className="mt-5 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-[var(--museum-text)] sm:text-5xl">
            ChronoMuseum{" "}
            <span className="text-[var(--era-2006)]">2006</span>
            <span className="text-[var(--museum-muted)]"> &ndash; </span>
            <span className="text-[var(--era-2046)]">2046</span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--museum-muted)] sm:text-base">
            Walk the corridor of human cryptography across four decades. Each
            wing preserves an era of secrets — from the first encoding nodes of
            2006, through the classical ciphers of 2026, to the sealed integrity
            core of 2046.
          </p>

          {/* Timeline */}
          <div className="mt-8">
            <div className="relative flex items-center justify-between gap-2">
              <div className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-[var(--era-2006)] via-[var(--era-2026)] to-[var(--era-2046)] opacity-40" />
              {timeline.map((node) => (
                <div
                  key={node.year}
                  className="relative flex flex-col items-center gap-2"
                >
                  <span
                    className="h-3 w-3 rounded-full ring-4 ring-[var(--museum-surface)]"
                    style={{ backgroundColor: node.color }}
                  />
                  <span className="font-mono text-xs font-bold text-[var(--museum-text)] sm:text-sm">
                    {node.year}
                  </span>
                  <span className="text-[10px] uppercase tracking-widest text-[var(--museum-muted)]">
                    {node.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Wing */}
        <section className="mt-8">
          <div className="relative overflow-hidden rounded-2xl border border-[var(--era-2046)]/40 bg-[var(--museum-surface)] p-6 shadow-[0_0_50px_-15px_rgba(16,185,129,0.45)] sm:p-8">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.12),transparent_55%)]" />

            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-[var(--era-2046)]/50 bg-[var(--era-2046)]/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--era-2046)]">
                    Featured Wing 04
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--museum-muted)]">
                    Vault Sealed &middot; 0 / 3 Stations
                  </span>
                </div>

                <h2 className="mt-3 text-2xl font-bold tracking-tight text-[var(--museum-text)] sm:text-3xl">
                  Cyber Escape Challenge
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--museum-muted)]">
                  Enter the 3D vault room and decode three era stations. The
                  final Humanity Archive is locked inside Wing 04 — only a
                  complete cryptographic sequence will open the door.
                </p>
              </div>

              <Link
                href="/cyber-escape-challenge"
                className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[var(--era-2046)] bg-[var(--era-2046)]/10 px-5 py-3 font-mono text-sm font-bold uppercase tracking-widest text-[var(--era-2046)] transition-colors hover:bg-[var(--era-2046)] hover:text-[var(--museum-bg)]"
              >
                Enter Challenge
                <span className="transition-transform group-hover:translate-x-1">
                  &rarr;
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* Era preview cards */}
        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[var(--museum-muted)]">
              Cryptography Eras
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--museum-muted)]">
              3 Exhibits
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {eras.map((era) => (
              <article
                key={era.year}
                className="group relative overflow-hidden rounded-xl border border-[var(--museum-border)] bg-[var(--museum-surface)] p-5 transition-colors hover:border-[var(--museum-border)] hover:bg-[var(--museum-surface-2)]"
              >
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-70"
                  style={{ backgroundColor: era.color }}
                />
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono text-2xl font-bold"
                    style={{ color: era.color }}
                  >
                    {era.year}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--museum-muted)]">
                    Era Node
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-[var(--museum-text)]">
                  {era.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--museum-muted)]">
                  {era.description}
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: era.color }}
                  />
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--museum-muted)]">
                    Preview
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
