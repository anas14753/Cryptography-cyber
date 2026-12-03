import Link from "next/link";

const stations = [
  {
    year: "2006",
    title: "Encoding Node",
    color: "var(--era-2006)",
    hint: "Station 01 · Origin Exhibit",
  },
  {
    year: "2026",
    title: "Classical Cipher Node",
    color: "var(--era-2026)",
    hint: "Station 02 · Present Exhibit",
  },
  {
    year: "2046",
    title: "Cryptographic Integrity Core",
    color: "var(--era-2046)",
    hint: "Station 03 · Future Exhibit",
  },
];

const statusItems = [
  { label: "Progress", value: "0/3" },
  { label: "Status", value: "Vault Sealed" },
];

export default function CyberEscapeChallengePage() {
  return (
    <div className="museum-grid-bg flex flex-1 flex-col">
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-10">
        {/* Mission status strip */}
        <section className="mb-6 rounded-xl border border-[var(--museum-border)] bg-[var(--museum-surface)]/90 px-4 py-3 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {statusItems.map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--museum-muted)]">
                    {item.label}:
                  </span>
                  <span className="font-mono text-sm font-bold text-[var(--museum-text)]">
                    {item.value}
                  </span>
                </div>
              ))}
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--danger)]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--museum-muted)]">
                  Live
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-md border border-[var(--museum-border)] bg-[var(--museum-surface-2)] px-3 py-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--museum-muted)]">
                Timer
              </span>
              <span className="font-mono text-sm font-bold tabular-nums text-[var(--era-2046)]">
                00:00
              </span>
            </div>
          </div>
        </section>

        {/* Main 2-column layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]">
          {/* 3D Museum Room Stage */}
          <section className="relative overflow-hidden rounded-2xl border border-[var(--museum-border)] bg-[var(--museum-surface)] shadow-[0_0_60px_-25px_rgba(56,189,248,0.5)]">
            <div className="flex items-center justify-between border-b border-[var(--museum-border)] px-4 py-2.5">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--museum-muted)]">
                Wing 04 · Vault Room
              </span>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--era-2046)]" />
                <span className="h-2 w-2 rounded-full bg-[var(--era-2026)]" />
                <span className="h-2 w-2 rounded-full bg-[var(--era-2006)]" />
              </div>
            </div>

            {/* Obsidian glass viewport */}
            <div className="relative min-h-[360px] overflow-hidden bg-[#05080f] p-6 sm:min-h-[460px] sm:p-8">
              {/* subtle grid */}
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(56,189,248,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(56,189,248,0.07)_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_85%)]" />
              {/* glow */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--era-2006)] opacity-10 blur-3xl" />
              <div className="pointer-events-none absolute bottom-0 right-0 h-48 w-48 rounded-full bg-[var(--era-2046)] opacity-10 blur-3xl" />

              <div className="relative flex min-h-[300px] flex-col items-center justify-center text-center sm:min-h-[400px]">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--museum-border)] bg-[var(--museum-surface-2)]/70">
                  <span className="font-mono text-2xl text-[var(--era-2006)]">
                    &#9671;
                  </span>
                </div>
                <p className="mt-4 font-mono text-sm font-bold uppercase tracking-[0.25em] text-[var(--museum-text)]">
                  3D Museum Room Stage
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-[var(--museum-muted)]">
                  Vault geometry, era pedestals, and lighting rig will mount
                  here.
                </p>
                <span className="mt-4 rounded-md border border-[var(--era-2046)]/40 bg-[var(--era-2046)]/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--era-2046)]">
                  Three.js 3D Room Stage &mdash; Ready for Step 6
                </span>
              </div>

              {/* Era indicators */}
              <div className="relative mt-6 grid grid-cols-3 gap-2 sm:mt-8">
                {stations.map((station) => (
                  <div
                    key={station.year}
                    className="flex flex-col items-center gap-1 rounded-lg border border-[var(--museum-border)] bg-[var(--museum-surface)]/60 px-2 py-2"
                  >
                    <span
                      className="h-1.5 w-full rounded-full opacity-80"
                      style={{ backgroundColor: station.color }}
                    />
                    <span
                      className="font-mono text-xs font-bold"
                      style={{ color: station.color }}
                    >
                      {station.year}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Mission Briefing & Era Station Selector */}
          <aside className="flex flex-col gap-4">
            <section className="rounded-2xl border border-[var(--museum-border)] bg-[var(--museum-surface)] p-5">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--era-2006)]">
                Mission Briefing
              </span>
              <h1 className="mt-2 text-xl font-bold tracking-tight text-[var(--museum-text)] sm:text-2xl">
                Cyber Escape Challenge
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[var(--museum-muted)]">
                In 2046, the final Humanity Archive has been locked deep inside
                Wing 04 of the ChronoMuseum. The vault sealed itself when the
                timeline fractured, scattering three cryptographic locks across
                the 2006, 2026, and 2046 exhibits. To reopen the archive, you
                must travel the corridor, recover each era&apos;s sequence, and
                restore the integrity chain. The clock is already counting.
              </p>
            </section>

            <section className="rounded-2xl border border-[var(--museum-border)] bg-[var(--museum-surface)] p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--museum-muted)]">
                  Era Stations
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--museum-muted)]">
                  0 / 3
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {stations.map((station, index) => (
                  <button
                    key={station.year}
                    type="button"
                    className="group flex w-full items-center gap-3 rounded-lg border border-[var(--museum-border)] bg-[var(--museum-surface-2)] p-3 text-left transition-colors hover:border-[var(--museum-text)]/30"
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border font-mono text-[10px] font-bold"
                      style={{
                        color: station.color,
                        borderColor: station.color,
                        backgroundColor: "rgba(255,255,255,0.02)",
                      }}
                    >
                      0{index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className="block font-mono text-xs font-bold"
                        style={{ color: station.color }}
                      >
                        {station.year} &middot; {station.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-[var(--museum-muted)]">
                        {station.hint}
                      </span>
                    </span>
                    <span className="font-mono text-xs text-[var(--museum-muted)] transition-transform group-hover:translate-x-0.5">
                      &rarr;
                    </span>
                  </button>
                ))}
              </div>

              <Link
                href="/"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--museum-border)] px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--museum-muted)] transition-colors hover:border-[var(--era-2006)] hover:text-[var(--era-2006)]"
              >
                &larr; Return to Museum Hub
              </Link>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
