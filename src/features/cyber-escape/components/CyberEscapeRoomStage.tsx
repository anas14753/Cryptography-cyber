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
      <div className="flex h-[260px] w-full items-center justify-center bg-[#05080f] font-mono text-xs uppercase tracking-[0.25em] text-white/50 sm:h-[360px] lg:h-[520px]">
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
  const [showBriefing, setShowBriefing] = useState(false);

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
    setShowBriefing(false);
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
      <section className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)]/90 px-3 py-2 backdrop-blur sm:px-4 sm:py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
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
                className="whitespace-nowrap"
                onClick={handleReset}
              >
                Reset
              </M3Button>
            ) : null}
            <M3Button
              href="/"
              variant="outlined"
              size="md"
              className="shrink-0 whitespace-nowrap"
            >
              &larr; Museum Hub
            </M3Button>
          </div>
        </div>
      </section>

      {/* Main split-screen: stacked on mobile/portrait iPad, side-by-side on PC */}
      <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        {/* 3D Museum Room Stage — intentionally free of Material Design 3 chrome */}
        <section className="flex flex-col overflow-hidden border border-[var(--md-sys-color-outline-variant)] bg-[#05080f] shadow-[0_0_60px_-25px_rgba(56,189,248,0.5)] lg:sticky lg:top-20">
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#05080f]/85 px-3 py-2 sm:px-4 sm:py-2.5">
            <span className="whitespace-nowrap font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-white/50">
              <span className="sm:hidden">Wing 04 · 3D Room</span>
              <span className="hidden sm:inline">Wing 04 · 3D Vault Room</span>
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCameraMode("overview")}
                className={`h-8 whitespace-nowrap border px-2.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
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
                className={`h-8 whitespace-nowrap border px-2.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                  cameraMode === "focus"
                    ? "border-white/40 bg-white/10 text-white"
                    : "border-white/10 text-white/40 hover:text-white/70"
                }`}
              >
                <span className="sm:hidden">Focus</span>
                <span className="hidden sm:inline">Focus Node</span>
              </button>
            </div>
          </div>

          {/* 3D Canvas Container */}
          <div className="relative h-[260px] w-full overflow-hidden sm:h-[360px] lg:h-[520px]">
            <MuseumCipherRoom3D
              activePuzzleId={activePuzzleId}
              solvedIds={solvedIds}
              cameraMode={cameraMode}
              phase={phase}
              feedbackStatus={feedback.status}
              onSelectPuzzle={handleSelectPuzzle}
            />
          </div>

          {/* Bottom Bar */}
          <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#05080f]/80 px-3 py-2 sm:gap-3 sm:px-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
              <span className="sm:hidden">Drag · Tap exhibit</span>
              <span className="hidden sm:inline">
                Drag to look · Click a 3D exhibit to inspect
              </span>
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
        </section>

        {/* Right column: mission / station switcher / terminal */}
        <aside className="flex min-w-0 flex-col gap-4">
          {showConsole ? (
            <>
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

              {/* Station Switcher Tab Bar + Briefing toggle */}
              <div className="flex items-stretch gap-1.5">
                <div className="grid min-w-0 flex-1 grid-cols-3 gap-1.5">
                  {ESCAPE_CONFIG.puzzles.map((puzzle, index) => {
                    const solved = solvedIds.includes(puzzle.id);
                    const active = activePuzzleId === puzzle.id;
                    return (
                      <button
                        key={puzzle.id}
                        type="button"
                        onClick={() => handleSelectPuzzle(puzzle.id)}
                        className={`flex min-h-[44px] flex-col items-center justify-center border px-1.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
                          active
                            ? "border-cyan-400/60 bg-cyan-400/10 text-white"
                            : "border-white/15 bg-[#09111e] text-white/50 hover:border-white/35 hover:text-white/80"
                        }`}
                      >
                        <span className="flex items-center gap-1 whitespace-nowrap">
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: puzzle.eraColor }}
                          />
                          {`0${index + 1} · ${puzzle.year}`}
                        </span>
                        <span
                          className={`mt-0.5 text-[9px] tracking-[0.16em] ${
                            solved ? "text-emerald-300" : "text-white/30"
                          }`}
                        >
                          {solved ? "OK" : active ? "ACTIVE" : "LOCKED"}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setShowBriefing((previous) => !previous)}
                  aria-expanded={showBriefing}
                  className={`shrink-0 border px-2.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                    showBriefing
                      ? "border-cyan-400/60 bg-cyan-400/10 text-cyan-200"
                      : "border-white/15 bg-[#09111e] text-white/50 hover:border-white/35 hover:text-white/80"
                  }`}
                >
                  Briefing
                </button>
              </div>

              {showBriefing ? (
                <div className="border border-white/15 bg-[#09111e] p-3">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--era-2006)]">
                    Mission Briefing
                  </span>
                  <p className="mt-2 font-mono text-xs leading-relaxed text-white/60">
                    {ESCAPE_CONFIG.missionStory}
                  </p>
                </div>
              ) : null}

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
            </>
          ) : (
            <>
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
                            className="block break-words font-mono text-xs font-bold"
                            style={{ color: puzzle.eraColor }}
                          >
                            {puzzle.year} &middot; {puzzle.title}
                          </span>
                          <span className="mt-0.5 block break-words text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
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
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
