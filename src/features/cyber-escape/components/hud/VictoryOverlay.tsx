"use client";

import { useEffect, useRef, useState } from "react";

import M3Button from "@/components/m3/M3Button";
import M3Card from "@/components/m3/M3Card";

import {
  ESCAPE_CONFIG,
  formatVictoryFlag,
  type PuzzleId,
} from "../../config/escapeConfig";
import { formatElapsed } from "../../hooks/useEscapeGame";

interface BestRun {
  bestTimeSeconds: number;
  cleanestRetries: number;
}

const LS_KEY = "chrono_museum_escape_best_v1";

function readBestRun(): BestRun | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      typeof parsed.bestTimeSeconds === "number" &&
      typeof parsed.cleanestRetries === "number"
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeBestRun(run: BestRun): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(run));
  } catch {
    // localStorage unavailable
  }
}

interface VictoryOverlayProps {
  appName: string;
  elapsedSeconds: number;
  attempts: Record<PuzzleId, number>;
  solvedCount: number;
  backHref?: string;
  onReplay: () => void;
  onExitRoom?: () => void;
  showStations?: boolean;
  onToggleStations?: () => void;
}

export default function VictoryOverlay({
  appName,
  elapsedSeconds,
  attempts,
  solvedCount,
  backHref,
  onReplay,
  onExitRoom,
  showStations = false,
  onToggleStations,
}: VictoryOverlayProps) {
  const [copied, setCopied] = useState(false);
  const [bestRun, setBestRun] = useState<BestRun | null>(null);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const hasRecordedRef = useRef(false);
  const [showLessons, setShowLessons] = useState(false);

  useEffect(() => {
    if (!copied) return;

    const timer = window.setTimeout(() => {
      setCopied(false);
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [copied]);

  const victoryFlag = formatVictoryFlag(appName);
  const totalAttempts = ESCAPE_CONFIG.puzzles.reduce(
    (sum, puzzle) => sum + (attempts[puzzle.id] ?? 0),
    0,
  );

  const handleCopyFlag = () => {
    void navigator.clipboard?.writeText(victoryFlag);
    setCopied(true);
  };

  useEffect(() => {
    if (hasRecordedRef.current) return;
    hasRecordedRef.current = true;
    const existing = readBestRun();
    const improved =
      !existing ||
      elapsedSeconds < existing.bestTimeSeconds ||
      (elapsedSeconds === existing.bestTimeSeconds &&
        totalAttempts < existing.cleanestRetries);
    if (improved) {
      const updated: BestRun = {
        bestTimeSeconds: elapsedSeconds,
        cleanestRetries: totalAttempts,
      };
      writeBestRun(updated);
      queueMicrotask(() => {
        setBestRun(updated);
        setIsNewRecord(true);
      });
    } else if (existing) {
      queueMicrotask(() => {
        setBestRun(existing);
      });
    }
  }, [elapsedSeconds, totalAttempts]);

  return (
    <M3Card variant="filled" className="p-4 sm:p-5 lg:p-6">
      <div className="flex flex-col gap-4 sm:gap-5">
        {/* Header */}
        <header className="flex flex-col gap-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--era-2046)]">
            Archive Restored &middot; All 3 Locks Open
          </span>
          <h2 className="text-lg font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-xl">
            {ESCAPE_CONFIG.victoryTitle}
          </h2>
          <p className="text-[13px] leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
            {ESCAPE_CONFIG.victoryMessage}
          </p>
        </header>

        {/* Victory Flag */}
        <div className="border border-[var(--era-2046)]/40 bg-[var(--era-2046)]/10 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--era-2046)]">
              Victory Flag
            </span>
            <button
              type="button"
              onClick={handleCopyFlag}
              className={`border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                copied
                  ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-300"
                  : "border-[var(--era-2046)]/40 text-[var(--era-2046)] hover:border-[var(--era-2046)]/70 hover:bg-[var(--era-2046)]/15"
              }`}
            >
              {copied ? "Copied" : "Copy Flag"}
            </button>
          </div>
          <p className="mt-2 break-all font-mono text-sm font-medium text-[var(--md-sys-color-on-surface)] sm:text-base">
            {victoryFlag}
          </p>
        </div>

        {/* Telemetry */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
          <div className="border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] p-3">
            <span className="font-mono text-[10px] whitespace-nowrap uppercase tracking-[0.2em] text-[var(--md-sys-color-on-surface-variant)]">
              Clear Time
            </span>
            <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[var(--era-2046)]">
              {formatElapsed(elapsedSeconds)}
            </p>
          </div>
          <div className="border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] p-3">
            <span className="font-mono text-[10px] whitespace-nowrap uppercase tracking-[0.2em] text-[var(--md-sys-color-on-surface-variant)]">
              Restored
            </span>
            <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[var(--era-2006)]">
              {solvedCount} / {ESCAPE_CONFIG.puzzles.length}
            </p>
          </div>
          <div className="border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] p-3">
            <span className="font-mono text-[10px] whitespace-nowrap uppercase tracking-[0.2em] text-[var(--md-sys-color-on-surface-variant)]">
              Retries
            </span>
            <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[var(--era-2026)]">
              {totalAttempts}
            </p>
          </div>
        </div>

        {/* Personal Best Row */}
        {bestRun && (
          <div className="flex flex-wrap items-center justify-between gap-2 border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] p-3">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--md-sys-color-on-surface-variant)]">
                Best Time:
              </span>
              <span className="font-mono text-base font-bold text-emerald-300">
                {formatElapsed(bestRun.bestTimeSeconds)}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--md-sys-color-on-surface-variant)]">
                Best Retries:
              </span>
              <span className="font-mono text-base font-bold text-emerald-300">
                {bestRun.cleanestRetries}
              </span>
            </div>
            {isNewRecord && (
              <span className="border border-emerald-400/50 bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300 whitespace-nowrap shrink-0">
                NEW RECORD
              </span>
            )}
          </div>
        )}

        {/* Security Lessons Collapsible Drawer */}
        <div className="border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)]">
          <button
            type="button"
            aria-expanded={showLessons}
            onClick={() => setShowLessons((prev) => !prev)}
            className="flex w-full items-center justify-between gap-2 border-b border-[var(--md-sys-color-outline-variant)] p-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-surface-container-high)]/50"
          >
            <span>
              {showLessons ? "Hide Security Lessons" : "Security Lessons (2006–2046)"}
            </span>
            <span
              className="h-2 w-2 transition-transform duration-200"
              style={{ transform: showLessons ? "rotate(180deg)" : undefined }}
            >
              ▼
            </span>
          </button>
          {showLessons && (
            <div className="p-3">
              <ul className="flex flex-col gap-3">
                <li className="font-mono text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                  <span className="block font-bold text-[var(--era-2006)]">
                    2006 · Encoding Is Not Encryption
                  </span>
                  Base64 only changes data representation for transport — anyone can
                  decode it instantly. Sensitive data requires authenticated encryption
                  (AES-GCM).
                </li>
                <li className="font-mono text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                  <span className="block font-bold text-[var(--era-2026)]">
                    2026 · Tiny Keyspaces Fail Fast
                  </span>
                  Fixed-shift classical ciphers (Caesar) expose only 25 possible keys,
                  falling immediately to brute force. Modern cryptography relies on
                  standard algorithms with &gt;=128-bit keys.
                </li>
                <li className="font-mono text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                  <span className="block font-bold text-[var(--era-2046)]">
                    2046 · Always Salt & Slow-Hash Secrets
                  </span>
                  Unsalted SHA-256 digests let attackers crack leaked passphrases rapidly
                  via candidate lists or rainbow tables. Real credential storage uses
                  Argon2id (or scrypt/bcrypt) with a unique random per-user salt.
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* Era Recap */}
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--md-sys-color-on-surface-variant)]">
            3-Era Recap
          </span>
          <ul className="flex flex-col gap-2">
            {ESCAPE_CONFIG.puzzles.map((puzzle) => {
              const wrongAttempts = attempts[puzzle.id] ?? 0;
              return (
                <li
                  key={puzzle.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-2 border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] p-3"
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: puzzle.eraColor }}
                  />
                  <span className="min-w-0 flex-1">
                    <span
                      className="block break-words font-mono text-xs font-bold"
                      style={{ color: puzzle.eraColor }}
                    >
                      {puzzle.year} &middot; {puzzle.title}
                    </span>
                    <span className="mt-0.5 block break-words text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                      {puzzle.category}
                    </span>
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--md-sys-color-on-surface-variant)]">
                    {wrongAttempts === 0
                      ? "Clean sweep"
                      : `${wrongAttempts} ${wrongAttempts === 1 ? "retry" : "retries"}`}
                  </span>
<span className="border border-emerald-400/50 bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300 whitespace-nowrap shrink-0">
                    UNLOCKED
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Primary Actions */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
          <M3Button
            variant="filled"
            size="lg"
            className="min-h-[48px] w-full"
            onClick={onReplay}
          >
            Replay Challenge
          </M3Button>
          <M3Button
            variant="outlined"
            size="lg"
            href={onExitRoom ? undefined : backHref}
            onClick={onExitRoom}
            className="min-h-[48px] w-full"
          >
            Return to Museum Hub
          </M3Button>
        </div>

        {/* Secondary: inspect puzzle terminals */}
        {onToggleStations ? (
          <M3Button
            variant="text"
            size="md"
            className="min-h-[44px] w-full text-[var(--md-sys-color-on-surface-variant)]"
            onClick={onToggleStations}
          >
            {showStations ? "Hide Puzzle Terminals" : "Inspect Puzzle Terminals"}
          </M3Button>
        ) : null}
      </div>
    </M3Card>
  );
}