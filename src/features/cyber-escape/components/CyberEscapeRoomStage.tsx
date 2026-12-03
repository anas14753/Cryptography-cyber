"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import M3Button from "@/components/m3/M3Button";
import M3Card from "@/components/m3/M3Card";

import { ESCAPE_CONFIG, type PuzzleId } from "../config/escapeConfig";
import { formatElapsed, useEscapeGame } from "../hooks/useEscapeGame";
import PuzzleTerminalHUD from "./hud/PuzzleTerminalHUD";

const MuseumCipherRoom3D = dynamic(
  () => import("./three/MuseumCipherRoom3D"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[340px] sm:h-[440px] lg:h-[560px] items-center justify-center bg-[#05080f] font-mono text-xs uppercase tracking-[0.25em] text-white/50">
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
    attempts,
    hintsRevealed,
    feedback,
    elapsedSeconds,
    startMission,
    selectPuzzle,
    revealHint,
    submitAnswer,
    resetMission,
  } = useEscapeGame();
  const [cameraMode, setCameraMode] = useState<CameraMode>("overview");

  const activePuzzleIndex = Math.max(
    0,
    ESCAPE_CONFIG.puzzles.findIndex(
      (puzzle) => puzzle.id === activePuzzleId,
    ),
  );
  const activePuzzle =
    ESCAPE_CONFIG.puzzles.find((puzzle) => puzzle.id === activePuzzleId) ??
    ESCAPE_CONFIG.puzzles[0];
  const showConsole = phase !== "intro" || cameraMode === "focus";

  const handleSelectPuzzle = (id: PuzzleId) => {
    if (phase === "intro") {
      startMission();
    }
    selectPuzzle(id);
    setCameraMode("focus");
  };

  const handleBeginFocus = () => {
    if (phase === "intro") {
      startMission();
    }
    setCameraMode("focus");
  };

  const handleReset = () => {
    resetMission();
    setCameraMode("overview");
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
      <section className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)]/90 px-4 py-2.5 backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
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
                Timer:
              </span>
              <span className="font-mono text-sm font-bold tabular-nums text-[var(--era-2046)]">
                {formatElapsed(elapsedSeconds)}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {solvedIds.length > 0 || phase !== "intro" ? (
              <M3Button
                variant="text"
                size="md"
                onClick={handleReset}
              >
                Reset
              </M3Button>
            ) : null}
            <M3Button
              href="/"
              variant="outlined"
              size="md"
              className="shrink-0"
            >
              &larr; Museum Hub
            </M3Button>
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

          <div
            className={`relative ${
              showConsole
                ? "h-[300px] sm:h-[380px] lg:h-[440px]"
                : "h-[340px] sm:h-[440px] lg:h-[560px]"
            }`}
          >
            <MuseumCipherRoom3D
              activePuzzleId={activePuzzleId}
              solvedIds={solvedIds}
              cameraMode={cameraMode}
              phase={phase}
              feedbackStatus={feedback.status}
              onSelectPuzzle={handleSelectPuzzle}
            />

            <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 border-t border-white/10 bg-[#05080f]/80 px-4 py-2 backdrop-blur">
              <span className="min-w-0 truncate font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
                Drag to look &middot; Click a 3D exhibit to inspect
              </span>
              <div className="flex shrink-0 items-center gap-3">
                {ESCAPE_CONFIG.puzzles.map((puzzle) => (
                  <span
                    key={puzzle.id}
                    className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.15em] text-white/40"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: puzzle.eraColor }}
                    />
                    {puzzle.year}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {showConsole ? (
            <PuzzleTerminalHUD
              key={activePuzzle.id}
              puzzle={activePuzzle}
              puzzleNumber={activePuzzleIndex + 1}
              totalPuzzles={ESCAPE_CONFIG.puzzles.length}
              isSolved={solvedIds.includes(activePuzzle.id)}
              attempts={attempts[activePuzzle.id] ?? 0}
              hintRevealed={Boolean(hintsRevealed[activePuzzle.id])}
              feedback={feedback}
              onSubmit={submitAnswer}
              onRevealHint={revealHint}
            />
          ) : null}
        </section>

        {/* Mission Briefing & Era Station Selector */}
        <aside className="flex flex-col gap-4">
          {phase === "victory" ? (
            <M3Card
              variant="filled"
              className="border border-[var(--era-2046)]/40 p-4 sm:p-5"
            >
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--era-2046)]">
                Archive Restored
              </span>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                {ESCAPE_CONFIG.victoryTitle}
              </p>
              <M3Button
                variant="filled"
                size="md"
                className="mt-3 w-full min-h-[48px]"
                onClick={handleReset}
              >
                Replay Challenge
              </M3Button>
            </M3Card>
          ) : null}

          <M3Card variant="filled" className="p-4 sm:p-5">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--era-2006)]">
              Mission Briefing
            </span>
            <h1 className="mt-2 text-lg font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-xl">
              {ESCAPE_CONFIG.wingTitle}
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
              {ESCAPE_CONFIG.missionStory}
            </p>
            {phase === "intro" ? (
              <M3Button
                variant="filled"
                size="md"
                className="mt-3 w-full min-h-[48px]"
                onClick={handleBeginFocus}
              >
                Begin / Resume Focus
              </M3Button>
            ) : null}
          </M3Card>

          <M3Card variant="outlined" className="p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--md-sys-color-on-surface-variant)]">
                Era Stations
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--md-sys-color-on-surface-variant)]">
                {solvedIds.length} / 3
              </span>
            </div>

            <div className="flex flex-col gap-2">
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
                        className="block truncate font-mono text-xs font-bold"
                        style={{ color: puzzle.eraColor }}
                      >
                        {puzzle.year} &middot; {puzzle.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                        {puzzle.category}
                      </span>
                    </span>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-bold ${
                        solved
                          ? "border-[var(--era-2046)] text-[var(--era-2046)]"
                          : "border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)]"
                      }`}
                    >
                      {solved ? "OK" : "\u2192"}
                    </span>
                  </button>
                );
              })}
            </div>
          </M3Card>
        </aside>
      </div>
    </div>
  );
}
