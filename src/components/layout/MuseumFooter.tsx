export default function MuseumFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-center text-[11px] text-[var(--md-sys-color-on-surface-variant)] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:text-left sm:text-xs lg:px-8">
        <span className="font-mono uppercase tracking-widest text-[var(--md-sys-color-on-surface)]">
          ChronoMuseum 2006&ndash;2046
        </span>
        <span>
          Nuit de l&apos;Info &middot; Cyber Escape Challenge (AMAN Technologies /
          SupNum)
        </span>
      </div>
    </footer>
  );
}
