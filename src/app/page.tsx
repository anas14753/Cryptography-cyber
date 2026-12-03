import M3Button from "@/components/m3/M3Button";
import M3Card from "@/components/m3/M3Card";

const eras = [
  {
    year: "2006",
    title: "Encoding Node",
    color: "var(--era-2006)",
    variant: "filled" as const,
    description:
      "The analog dawn. Where hand-written encoding, early web ciphers, and the first shared secrets were etched into the timeline.",
  },
  {
    year: "2026",
    title: "Classical Cipher Node",
    color: "var(--era-2026)",
    variant: "outlined" as const,
    description:
      "The present exhibit. Classical ciphers meet modern adversaries — substitution, transposition, and the art of hiding in plain sight.",
  },
  {
    year: "2046",
    title: "Cryptographic Integrity Core",
    color: "var(--era-2046)",
    variant: "elevated" as const,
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
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        {/* Hero */}
        <M3Card
          variant="elevated"
          className="relative overflow-hidden border border-[var(--md-sys-color-outline-variant)]/60"
        >
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[var(--era-2006)] opacity-10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[var(--era-2046)] opacity-10 blur-3xl" />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--era-2006)]">
              Humanity Evolution Museum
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
                      className="h-3 w-3 rounded-full ring-4 ring-[var(--md-sys-color-surface-container-low)]"
                      style={{ backgroundColor: node.color }}
                    />
                    <span className="font-mono text-xs font-bold text-[var(--md-sys-color-on-surface)] sm:text-sm">
                      {node.year}
                    </span>
                    <span className="text-[10px] uppercase tracking-widest text-[var(--md-sys-color-on-surface-variant)]">
                      {node.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <M3Button
                href="/cyber-escape-challenge"
                size="lg"
                className="w-full min-h-[48px] sm:w-auto"
              >
                Enter Cyber Escape Challenge
              </M3Button>
              <M3Button
                href="#exhibits"
                variant="tonal"
                size="lg"
                className="w-full min-h-[48px] sm:w-auto"
              >
                Browse Exhibits
              </M3Button>
            </div>
          </div>
        </M3Card>

        {/* Featured Wing */}
        <section className="mt-6 sm:mt-8">
          <M3Card
            variant="outlined"
            className="relative overflow-hidden border-[var(--era-2046)]/40"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(110,231,183,0.12),transparent_55%)]" />

            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[var(--era-2046)]/50 bg-[var(--era-2046)]/10 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--era-2046)]">
                    Featured Wing 04
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--md-sys-color-on-surface-variant)]">
                    Vault Sealed &middot; 0 / 3 Stations
                  </span>
                </div>

                <h2 className="mt-3 text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl">
                  Cyber Escape Challenge
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                  Enter the 3D vault room and decode three era stations. The
                  final Humanity Archive is locked inside Wing 04 — only a
                  complete cryptographic sequence will open the door.
                </p>
              </div>

              <M3Button
                href="/cyber-escape-challenge"
                variant="filled"
                size="lg"
                className="w-full min-h-[48px] shrink-0 md:w-auto"
              >
                Enter Challenge
                <span aria-hidden="true">&rarr;</span>
              </M3Button>
            </div>
          </M3Card>
        </section>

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

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {eras.map((era) => (
              <M3Card
                key={era.year}
                variant={era.variant}
                className="group relative flex flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-80"
                  style={{ backgroundColor: era.color }}
                />
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono text-2xl font-bold"
                    style={{ color: era.color }}
                  >
                    {era.year}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--md-sys-color-on-surface-variant)]">
                    Era Node
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-[var(--md-sys-color-on-surface)]">
                  {era.title}
                </h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                  {era.description}
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: era.color }}
                  />
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--md-sys-color-on-surface-variant)]">
                    Preview
                  </span>
                </div>
              </M3Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
