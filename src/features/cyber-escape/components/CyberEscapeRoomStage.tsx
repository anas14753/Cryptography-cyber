"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import M3Button from "@/components/m3/M3Button";
import M3Card from "@/components/m3/M3Card";

import { ESCAPE_CONFIG, type PuzzleId } from "../config/escapeConfig";
import { formatElapsed, useEscapeGame } from "../hooks/useEscapeGame";

const MuseumCipherRoom3D = dynamic(
  () => import("./three/MuseumCipherRoom3D"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] sm:h-[440px] lg:h-[540px] items-center justify-center bg-[#05080f] font-mono text-xs uppercase tracking-[0.25em] text-white/50">
        Initializing 3D Vault Room...
      </div>
    ),
  },
);

type CameraMode = "overview" | "focus";

export default function CyberEscapeRoomStage() {
  const {
    phase,
    activePuzzleId,
    solvedIds,
    feedback,
    elapsedSeconds,
    startMission,
    selectPuzzle,
  } = useEscapeGame();
  const [cameraMode, setCameraMode] = useState<CameraMode>("overview");

  const handleSelectPuzzle = (id: PuzzleId) => {
    selectPuzzle(id);
    setCameraMode("focus");
  };

  const statusLabel =
    phase === "victory"
      ? "Archive Restored"
      : phase === "intro"
        ? "Vault Sealed"
        : feedback.status === "correct"
          ? "Lock Released"
          : feedback.status === "wrong"
            ? "Access Denied"
            : feedback.status === "checking"
              ? "Verifying"
              : feedback.status === "error"
                ? "Signal Lost"
                : "Mission Active";

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {/* Mission status strip */}
      <section className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)]/90 px-4 py-3 backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--md-sys-color-on-surface-variant)]">
                Progress:
              </span>
              <span className="font-mono text-sm font-bold text-[var(--md-sys-color-on-surface)]">
                {solvedIds.length}/3
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--md-sys-color-on-surface-variant)]">
                Status:
              </span>
              <span className="font-mono text-sm font-bold text-[var(--md-sys-color-on-surface)]">
                {statusLabel}
              </span>
            </div>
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
              {formatElapsed(elapsedSeconds)}
            </span>
          </div>
        </div>
      </section>

      {/* Main layout: 1 column on mobile/portrait iPad, 2 columns on landscape iPad/PC */}
      <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-[1.75fr_1fr]">
        {/* 3D Museum Room Stage — intentionally free of Material Design 3 chrome */}
        <section className="relative overflow-hidden rounded-none border border-[var(--md-sys-color-outline-variant)] bg-[#05080f] shadow-[0_0_60px_-25px_rgba(56,189,248,0.5)]">
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#05080f]/85 px-4 py-2.5 backdrop-blur">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-white/50">
              Wing 04 · 3D Vault Room
            </span>
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setCameraMode("overview")}
                className={`border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                  cameraMode === "overview"
                    ? "border-white/40 bg-white/10 text-white"
                    : "border-white/10 text-white/40 hover:text-white/70"
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => setCameraMode("focus")}
                className={`border border-l-0 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                  cameraMode === "focus"
                    ? "border-white/40 bg-white/10 text-white"
                    : "border-white/10 text-white/40 hover:text-white/70"
                }`}
              >
                Focus Node
              </button>
            </div>
          </div>

          <MuseumCipherRoom3D
            activePuzzleId={activePuzzleId}
            solvedIds={solvedIds}
            cameraMode={cameraMode}
            phase={phase}
            feedbackStatus={feedback.status}
            onSelectPuzzle={handleSelectPuzzle}
          />
        </section>

        {/* Mission Briefing & Era Station Selector */}
        <aside className="flex flex-col gap-4">
          <M3Card variant="filled">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--era-2006)]">
              Mission Briefing
            </span>
            <h1 className="mt-2 text-xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl">
              {ESCAPE_CONFIG.wingTitle}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
              {ESCAPE_CONFIG.missionStory}
            </p>
            {phase === "intro" ? (
              <M3Button
                variant="filled"
                size="lg"
                className="mt-4 w-full min-h-[48px]"
                onClick={startMission}
              >
                Begin / Resume Focus
              </M3Button>
            ) : null}
          </M3Card>

          <M3Card variant="outlined">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--md-sys-color-on-surface-variant)]">
                Era Stations
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--md-sys-color-on-surface-variant)]">
                {solvedIds.length} / 3
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {ESCAPE_CONFIG.puzzles.map((puzzle, index) => {
                const solved = solvedIds.includes(puzzle.id);
                const active = activePuzzleId === puzzle.id;
                return (
                  <button
                    key={puzzle.id}
                    type="button"
                    onClick={() => handleSelectPuzzle(puzzle.id)}
                    className={`group flex min-h-[48px] w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors ${
                      active
                        ? "border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-highest)]"
                        : "border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] hover:border-[var(--md-sys-color-outline)]"
                    }`}
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-bold"
                      style={{
                        color: puzzle.eraColor,
                        borderColor: puzzle.eraColor,
                        backgroundColor: "rgba(255,255,255,0.02)",
                      }}
                    >
                      0{index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className="block font-mono text-xs font-bold"
                        style={{ color: puzzle.eraColor }}
                      >
                        {puzzle.year} &middot; {puzzle.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                        {puzzle.category}
                      </span>
                    </span>
                    <span className="font-mono text-xs text-[var(--md-sys-color-on-surface-variant)]">
                      {solved ? "OK" : "\u2192"}
                    </span>
                  </button>
                );
              })}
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
    </div>
  );
}
