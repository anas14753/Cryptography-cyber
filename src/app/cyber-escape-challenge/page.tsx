import M3Button from "@/components/m3/M3Button";
import M3Card from "@/components/m3/M3Card";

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
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-6 md:py-6 lg:px-8 lg:py-8">
        {/* Mission status strip */}
        <section className="mb-4 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)]/90 px-4 py-3 backdrop-blur sm:mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {statusItems.map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--md-sys-color-on-surface-variant)]">
                    {item.label}:
                  </span>
                  <span className="font-mono text-sm font-bold text-[var(--md-sys-color-on-surface)]">
                    {item.value}
                  </span>
                </div>
              ))}
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--danger)]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--md-sys-color-on-surface-variant)]">
                  Live
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] px-3 py-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--md-sys-color-on-surface-variant)]">
                Timer
              </span>
              <span className="font-mono text-sm font-bold tabular-nums text-[var(--era-2046)]">
                00:00
              </span>
            </div>
          </div>
        </section>

        {/* Main layout: 1 column on mobile/portrait iPad, 2 columns on landscape iPad/PC */}
        <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-[1.75fr_1fr]">
          {/* 3D Museum Room Stage — intentionally free of Material Design 3 chrome */}
          <section className="relative overflow-hidden rounded-none border border-[var(--md-sys-color-outline-variant)] bg-[#05080f] shadow-[0_0_60px_-25px_rgba(56,189,248,0.5)]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-white/50">
                Wing 04 · Vault Room
              </span>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--era-2046)]" />
                <span className="h-2 w-2 rounded-full bg-[var(--era-2026)]" />
                <span className="h-2 w-2 rounded-full bg-[var(--era-2006)]" />
              </div>
            </div>

            {/* Obsidian 3D canvas viewport */}
            <div className="relative flex min-h-[300px] flex-col overflow-hidden bg-[#05080f] p-4 sm:min-h-[420px] sm:p-6 lg:min-h-[540px] lg:p-8">
              {/* subtle grid */}
              <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(56,189,248,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(56,189,248,0.07)_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_85%)]" />
              {/* glow */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--era-2006)] opacity-10 blur-3xl" />
              <div className="pointer-events-none absolute bottom-0 right-0 h-48 w-48 rounded-full bg-[var(--era-2046)] opacity-10 blur-3xl" />

              <div className="relative flex flex-1 flex-col items-center justify-center py-8 text-center sm:py-12 lg:py-16">
                <div className="flex h-14 w-14 items-center justify-center border border-white/20 bg-white/[0.02]">
                  <span className="font-mono text-2xl text-[var(--era-2006)]">
                    &#9671;
                  </span>
                </div>
                <p className="mt-4 font-mono text-sm font-bold uppercase tracking-[0.25em] text-white/80">
                  3D Museum Room Stage
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-white/45">
                  Vault geometry, era pedestals, and lighting rig will mount
                  here.
                </p>
                <span className="mt-4 border border-[var(--era-2046)]/40 bg-[var(--era-2046)]/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--era-2046)]">
                  Three.js 3D Room Stage &mdash; Ready for Step 6
                </span>
              </div>

              {/* Flat era indicators — no M3 card chrome */}
              <div className="relative grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
                {stations.map((station, index) => (
                  <div key={station.year} className="flex flex-col gap-1.5">
                    <span
                      className="h-0.5 w-full opacity-80"
                      style={{ backgroundColor: station.color }}
                    />
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className="font-mono text-xs font-bold"
                        style={{ color: station.color }}
                      >
                        {station.year}
                      </span>
                      <span className="font-mono text-[9px] uppercase tracking-widest text-white/40">
                        0{index + 1}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Mission Briefing & Era Station Selector */}
          <aside className="flex flex-col gap-4">
            <M3Card variant="filled">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--era-2006)]">
                Mission Briefing
              </span>
              <h1 className="mt-2 text-xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl">
                Cyber Escape Challenge
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                In 2046, the final Humanity Archive has been locked deep inside
                Wing 04 of the ChronoMuseum. The vault sealed itself when the
                timeline fractured, scattering three cryptographic locks across
                the 2006, 2026, and 2046 exhibits. To reopen the archive, you
                must travel the corridor, recover each era&apos;s sequence, and
                restore the integrity chain. The clock is already counting.
              </p>
            </M3Card>

            <M3Card variant="outlined">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--md-sys-color-on-surface-variant)]">
                  Era Stations
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--md-sys-color-on-surface-variant)]">
                  0 / 3
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {stations.map((station, index) => (
                  <button
                    key={station.year}
                    type="button"
                    className="group flex min-h-[48px] w-full items-center gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] p-3 text-left transition-colors hover:border-[var(--md-sys-color-outline)]"
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-bold"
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
                      <span className="mt-0.5 block truncate text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                        {station.hint}
                      </span>
                    </span>
                    <span className="font-mono text-xs text-[var(--md-sys-color-on-surface-variant)] transition-transform group-hover:translate-x-0.5">
                      &rarr;
                    </span>
                  </button>
                ))}
              </div>

              <M3Button
                href="/"
                variant="outlined"
                size="lg"
                className="mt-4 w-full min-h-[48px]"
              >
                &larr; Return to Museum Hub
              </M3Button>
            </M3Card>
          </aside>
        </div>
      </main>
    </div>
  );
}
