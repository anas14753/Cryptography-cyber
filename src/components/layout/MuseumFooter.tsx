export default function MuseumFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--museum-border)] bg-[var(--museum-surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-center text-[11px] text-[var(--museum-muted)] sm:flex-row sm:items-center sm:justify-between sm:text-left">
        <span className="font-mono uppercase tracking-widest">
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
