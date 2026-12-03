"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/", label: "Museum Hub" },
  { href: "/cyber-escape-challenge", label: "Cyber Escape Challenge" },
];

export default function MuseumHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--museum-border)] bg-[var(--museum-bg)]/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--era-2006)]">
            Humanity Evolution 2006&ndash;2046
          </span>
          <span className="font-mono text-sm font-bold text-[var(--museum-text)]">
            WING 04 // CRYPTO VAULT
          </span>
        </div>

        <nav className="flex items-center gap-2">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? "border-[var(--era-2006)] bg-[var(--museum-surface-2)] text-[var(--era-2006)]"
                    : "border-transparent text-[var(--museum-muted)] hover:border-[var(--museum-border)] hover:text-[var(--museum-text)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
