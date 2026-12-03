import type { ReactNode } from "react";
import M3Button from "@/components/m3/M3Button";
import M3Card from "@/components/m3/M3Card";

const eras: {
  year: string;
  title: string;
  tag: string;
  color: string;
  variant: "filled" | "outlined" | "elevated";
  description: string;
  icon: ReactNode;
}[] = [
  {
    year: "2006",
    title: "Encoding Node",
    tag: "Base64 Encoding",
    color: "var(--era-2006)",
    variant: "filled",
    description:
      "The analog dawn. Where hand-written encoding, early web ciphers, and the first shared secrets were etched into the timeline.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
      >
        <path d="m8 7-5 5 5 5" />
        <path d="m16 7 5 5-5 5" />
        <path d="m13.5 5-3 14" />
      </svg>
    ),
  },
  {
    year: "2026",
    title: "Classical Cipher Node",
    tag: "Caesar Shift",
    color: "var(--era-2026)",
    variant: "outlined",
    description:
      "The present exhibit. Classical ciphers meet modern adversaries — substitution, transposition, and the art of hiding in plain sight.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
      >
        <path d="M21 12a9 9 0 1 1-3.2-6.9" />
        <path d="M21 3v5h-5" />
        <path d="M12 8v4l3 2" />
      </svg>
    ),
  },
  {
    year: "2046",
    title: "Cryptographic Integrity Core",
    tag: "SHA-256 Hash Audit",
    color: "var(--era-2046)",
    variant: "elevated",
    description:
      "The sealed future. A quantum-era archive whose integrity core holds the final Humanity record behind layered cryptography.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
      >
        <path d="M12 3 4 6v6c0 4.5 3.2 7.9 8 9 4.8-1.1 8-4.5 8-9V6l-8-3Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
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
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        {/* Hero */}
        <M3Card
          variant="elevated"
          className="relative overflow-hidden border border-[var(--md-sys-color-outline-variant)]/60"
        >
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[var(--era-2006)] opacity-10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[var(--era-2046)] opacity-10 blur-3xl" />

          <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-[1.25fr_0.95fr] lg:items-center">
            {/* Left: intro */}
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--era-2006)]">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: "var(--era-2006)" }}
                />
                Humanity Evolution Museum &middot; 2006&ndash;2046
              </span>

              <h1 className="mt-5 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-4xl lg:text-5xl">
                ChronoMuseum{" "}
                <span className="text-[var(--era-2006)]">2006</span>
                <span className="text-[var(--md-sys-color-on-surface-variant)]">
                  {" "}
                  &ndash;{" "}
                </span>
                <span className="text-[var(--era-2046)]">2046</span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
                Walk the corridor of human cryptography across four decades.
                Each wing preserves an era of secrets, from the first encoding
                nodes to the sealed integrity core of a quantum future.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <M3Button
                  href="/cyber-escape-challenge"
                  size="lg"
                  className="w-full min-h-[48px] text-sm sm:text-base whitespace-nowrap px-5 sm:w-auto"
                >
                  Enter Cyber Escape Challenge
                  <span aria-hidden="true">&rarr;</span>
                </M3Button>
                <M3Button
                  href="#exhibits"
                  variant="tonal"
                  size="lg"
                  className="w-full min-h-[48px] sm:w-auto"
                >
                  Explore 3 Eras
                </M3Button>
              </div>
            </div>

            {/* Right: Wing 04 telemetry panel */}
            <div className="rounded-[20px] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.25em] text-[var(--md-sys-color-on-surface-variant)]">
                  Wing 04 Telemetry
                </span>
                <span className="rounded-full border border-[var(--era-2046)]/40 bg-[var(--era-2046)]/10 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[var(--era-2046)]">
                  Live
                </span>
              </div>

              <h2 className="mt-2 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
                Evolution Timeline
              </h2>

              <ol className="relative mt-4 space-y-2.5">
                {timeline.map((node, index) => (
                  <li key={node.year} className="flex items-stretch gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className="mt-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-[var(--md-sys-color-surface-container-high)]"
                        style={{ backgroundColor: node.color }}
                      />
                      {index < timeline.length - 1 ? (
                        <span className="mt-1 w-px flex-1 bg-[var(--md-sys-color-outline-variant)]" />
                      ) : null}
                    </div>
                    <div className="flex flex-1 items-center justify-between gap-2 rounded-xl bg-[var(--md-sys-color-surface-container)] px-3 py-2">
                      <span
                        className="font-mono text-sm font-bold"
                        style={{ color: node.color }}
                      >
                        {node.year}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--md-sys-color-on-surface-variant)]">
                        {node.label}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[var(--md-sys-color-outline-variant)] px-3 py-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--md-sys-color-on-surface-variant)]">
                  Wing 04 Status
                </span>
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--era-2046)]">
                  Vault Sealed
                </span>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]"
                >
                  <path d="M12 2 2 7l10 5 10-5-10-5Z" />
                  <path d="m2 17 10 5 10-5" />
                  <path d="m2 12 10 5 10-5" />
                </svg>
                <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                  3 Interactive 3D Cryptography Stations
                </span>
              </div>
            </div>
          </div>
        </M3Card>

        {/* Era preview cards */}
        <section id="exhibits" className="mt-8 scroll-mt-24 sm:mt-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[var(--md-sys-color-on-surface-variant)]">
              Cryptography Eras
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--md-sys-color-on-surface-variant)]">
              3 Exhibits
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {eras.map((era) => (
              <M3Card
                key={era.year}
                variant={era.variant}
                className="group relative flex flex-col justify-between overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em]"
                      style={{
                        color: era.color,
                        borderColor: `color-mix(in srgb, ${era.color} 45%, transparent)`,
                        backgroundColor: `color-mix(in srgb, ${era.color} 12%, transparent)`,
                      }}
                    >
                      <span className="flex items-center justify-center">
                        {era.icon}
                      </span>
                      {era.tag}
                    </span>
                    <span
                      className="font-mono text-2xl font-bold"
                      style={{ color: era.color }}
                    >
                      {era.year}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-semibold text-[var(--md-sys-color-on-surface)]">
                    {era.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                    {era.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2">
                  <M3Button
                    href="/cyber-escape-challenge"
                    variant="text"
                    className="px-0 hover:bg-transparent"
                  >
                    Inspect Exhibit
                    <span aria-hidden="true">&rarr;</span>
                  </M3Button>
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: era.color }}
                  />
                </div>
              </M3Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
