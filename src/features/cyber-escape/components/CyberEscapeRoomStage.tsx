"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";

import M3Button from "@/components/m3/M3Button";
import M3Card from "@/components/m3/M3Card";

import {
  DEFAULT_APP_NAME,
  ESCAPE_CONFIG,
  type PuzzleId,
} from "../config/escapeConfig";
import { formatElapsed, useEscapeGame } from "../hooks/useEscapeGame";
import {
  playAccessDenied,
  playToneClick,
  playUnlockChime,
  playVictoryChord,
  readMutedPreference,
  writeMutedPreference,
} from "../utils/escapeAudio";
import PuzzleTerminalHUD from "./hud/PuzzleTerminalHUD";
import VictoryOverlay from "./hud/VictoryOverlay";
import VaultAuditLog, {
  type AuditLevel,
  type AuditLogEntry,
} from "./hud/VaultAuditLog";
import RoomMinimap, { type PlayerPose } from "./three/RoomMinimap";
import type { CharacterFactory } from "./three/characterRig";
import type { CameraMode, MobileMoveVector } from "./three/MuseumCipherRoom3D";

const MuseumCipherRoom3D = dynamic(
  () => import("./three/MuseumCipherRoom3D"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[340px] sm:h-[420px] md:h-[460px] lg:h-[calc(100dvh-260px)] lg:min-h-[480px] lg:max-h-[820px] w-full items-center justify-center bg-[#05080f] font-mono text-xs uppercase tracking-[0.25em] text-white/50">
        Initializing 3D Vault Room...
      </div>
    ),
  },
);

export interface CyberEscapeRoomStageProps {
  appName?: string;
  backHref?: string;
  createCharacter?: CharacterFactory;
  onExitRoom?: () => void;
}

const CAMERA_MODES = [
  { id: "follow", short: "Follow", full: "Follow" },
  { id: "overview", short: "Room", full: "Overview" },
  { id: "focus", short: "Focus", full: "Focus Node" },
] as const;

const DPadButton = ({
  symbol,
  label,
  x,
  z,
  setMoveDir,
}: {
  symbol: string;
  label: string;
  x: number;
  z: number;
  setMoveDir: (x: number, z: number) => void;
}) => (
  <button
    type="button"
    aria-label={label}
    onPointerDown={() => setMoveDir(x, z)}
    onPointerUp={() => setMoveDir(0, 0)}
    onPointerLeave={() => setMoveDir(0, 0)}
    onPointerCancel={() => setMoveDir(0, 0)}
    className="flex h-11 w-11 lg:h-10 lg:w-10 touch-none select-none items-center justify-center border border-white/20 bg-[#05080f]/80 font-mono text-base text-white/80 backdrop-blur active:border-cyan-400 active:bg-cyan-400/20 transition-colors"
    style={{ WebkitTouchCallout: "none" }}
    onContextMenu={(e) => e.preventDefault()}
  >
    {symbol}
  </button>
);

export default function CyberEscapeRoomStage({
  appName = DEFAULT_APP_NAME,
  backHref = "/",
  createCharacter,
  onExitRoom,
}: CyberEscapeRoomStageProps = {}) {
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

  const [cameraMode, setCameraMode] = useState<CameraMode>("follow");
  const [showBriefing, setShowBriefing] = useState(false);
  const [inspectSolvedStations, setInspectSolvedStations] = useState(false);
  const [nearbyPuzzleId, setNearbyPuzzleId] = useState<PuzzleId | null>(null);
  const mobileMoveRef = useRef<MobileMoveVector>({ x: 0, z: 0 });
  const playerPoseRef = useRef<PlayerPose>({ x: 0, z: 5.2, yaw: Math.PI });

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const nextLogIdRef = useRef(1);
  const elapsedRef = useRef(elapsedSeconds);
  useEffect(() => {
    elapsedRef.current = elapsedSeconds;
  }, [elapsedSeconds]);

  const [isMuted, setIsMuted] = useState(false);
  const isMutedRef = useRef(false);
  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);
  useEffect(() => {
    queueMicrotask(() => setIsMuted(readMutedPreference()));
  }, []);

  const [squadPlayerName, setSquadPlayerName] = useState<string | null>(null);
  const [isAtariEmbedded, setIsAtariEmbedded] = useState(false);
  const solvedCountRef = useRef(solvedIds.length);
  const totalAttemptsRef = useRef(0);
  useEffect(() => {
    solvedCountRef.current = solvedIds.length;
  }, [solvedIds.length]);
  useEffect(() => {
    totalAttemptsRef.current = attempts[1] + attempts[2] + attempts[3];
  }, [attempts]);
  useEffect(() => {
    const api = window.ChronosAtari;
    if (!api) return;
    queueMicrotask(() => setIsAtariEmbedded(api.isEmbedded()));
    const unsubscribe = api.onSquadUpdate((squad) => {
      const nextName = squad.connected && squad.localPlayer?.name ? squad.localPlayer.name : null;
      queueMicrotask(() => setSquadPlayerName(nextName));
    });
    return unsubscribe;
  }, []);

  const prevPhaseRef = useRef(phase);
  const prevFeedbackStatusRef = useRef(feedback.status);
  const appendAuditLog = useCallback(
    (node: string, event: string, level: AuditLevel) => {
      const entry: AuditLogEntry = {
        id: nextLogIdRef.current++,
        time: formatElapsed(elapsedRef.current),
        node,
        event,
        level,
      };
      setAuditLogs((prev) => [...prev.slice(-15), entry]);
    },
    [],
  );
  useEffect(() => {
    const becameVictory = prevPhaseRef.current === "playing" && phase === "victory";
    const statusChanged = feedback.status !== prevFeedbackStatusRef.current;
    const currentStatus = feedback.status;
    const currentPuzzleId = feedback.puzzleId;
    prevPhaseRef.current = phase;
    prevFeedbackStatusRef.current = feedback.status;
    if (!becameVictory && !statusChanged) return;
    if (becameVictory) playVictoryChord(isMutedRef.current);
    if (statusChanged) {
      if (currentStatus === "correct") playUnlockChime(isMutedRef.current);
      if (currentStatus === "wrong" || currentStatus === "error")
        playAccessDenied(isMutedRef.current);
    }
    queueMicrotask(() => {
      if (statusChanged) {
        const nodeTag = currentPuzzleId ? `NODE_0${currentPuzzleId}` : "SYSTEM";
        if (currentStatus === "checking") {
          appendAuditLog(nodeTag, "VERIFY_REQUEST · Checking digest", "info");
        } else if (currentStatus === "correct") {
          appendAuditLog(nodeTag, "CHECK_200_OK · Lock released", "success");
          const solvedTotal = Math.max(1, solvedCountRef.current);
          const milestoneScore = Math.max(
            500,
            solvedTotal * 1000 - Math.max(0, totalAttemptsRef.current - solvedTotal) * 50,
          );
          window.ChronosAtari?.submitScore(milestoneScore);
          window.ChronosAtari?.emitEvent("node_unlocked", {
            puzzleId: currentPuzzleId,
            solvedCount: solvedTotal,
            score: milestoneScore,
          });
        } else if (currentStatus === "wrong") {
          appendAuditLog(nodeTag, "ACCESS_DENIED · Invalid token", "warn");
        } else if (currentStatus === "error") {
          appendAuditLog(
            nodeTag,
            "GATEWAY_ALERT · Verification halted",
            "error",
          );
        }
      }
      if (becameVictory) {
        appendAuditLog("VAULT_2046", "ARCHIVE_OPEN · All 3 locks released", "success");
        const totalTries = totalAttemptsRef.current;
        const wrongAttempts = Math.max(0, totalTries - 3);
        const finalScore = Math.max(
          1000,
          3000 + Math.max(0, 300 - elapsedRef.current) * 5 - wrongAttempts * 100,
        );
        window.ChronosAtari?.submitScore(finalScore);
        window.ChronosAtari?.emitEvent("victory", {
          score: finalScore,
          elapsedSeconds: elapsedRef.current,
          attempts: totalTries,
        });
      }
    });
  }, [phase, feedback.status, feedback.puzzleId, appendAuditLog]);

  const activePuzzleIndex = Math.max(
    0,
    ESCAPE_CONFIG.puzzles.findIndex(
      (puzzle) => puzzle.id === activePuzzleId,
    ),
  );
  const activePuzzle =
    ESCAPE_CONFIG.puzzles.find((puzzle) => puzzle.id === activePuzzleId) ??
    ESCAPE_CONFIG.puzzles[0];
  const nearbyPuzzle = nearbyPuzzleId
    ? ESCAPE_CONFIG.puzzles.find((puzzle) => puzzle.id === nearbyPuzzleId) ?? null
    : null;
  const showConsole = phase !== "intro" || cameraMode === "focus";

  const handleSelectPuzzle = useCallback(
    (id: PuzzleId) => {
      playToneClick(isMuted);
      appendAuditLog(`NODE_0${id}`, "TERMINAL_FOCUS · Station opened", "info");
      if (phase === "intro") {
        startMission();
      }
      selectPuzzle(id);
      setCameraMode("focus");
    },
    [isMuted, phase, selectPuzzle, startMission, appendAuditLog],
  );

  const handleBeginFocus = () => {
    playToneClick(isMuted);
    if (phase === "intro") {
      startMission();
      appendAuditLog("GALLERY", "SESSION_START · Explorer deployed", "info");
    }
    setCameraMode("follow");
  };

  const handleSetCameraMode = (mode: CameraMode) => {
    playToneClick(isMuted);
    setCameraMode(mode);
  };

  const handleReset = () => {
    resetMission();
    setCameraMode("follow");
    setShowBriefing(false);
    setInspectSolvedStations(false);
    setAuditLogs([]);
  };

  const handleToggleAudio = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    writeMutedPreference(nextMuted);
    if (!nextMuted) {
      playToneClick(false);
    }
  };

  const setMoveDir = (x: number, z: number) => {
    mobileMoveRef.current = { x, z };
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

  const stageRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const nativeFullscreenActiveRef = useRef(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      if (active) {
        nativeFullscreenActiveRef.current = true;
        setIsFullscreen(true);
      } else if (nativeFullscreenActiveRef.current) {
        nativeFullscreenActiveRef.current = false;
        setIsFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFullscreen(false);
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isFullscreen]);

  const handleToggleFullscreen = () => {
    playToneClick(isMuted);
    const next = !isFullscreen;
    setIsFullscreen(next);
    if (next) {
      if (document.fullscreenEnabled && stageRef.current?.requestFullscreen) {
        void stageRef.current.requestFullscreen().catch(() => {});
      }
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        void document.exitFullscreen().catch(() => {});
      }
    }
  };

  return (
    <div ref={stageRef} className={isFullscreen ? "fixed inset-0 z-50 flex flex-col gap-3 overflow-y-auto bg-[var(--md-sys-color-background)] p-3 sm:p-4 lg:p-5" : "flex flex-col gap-3 sm:gap-4"}>
      {/* Mission status strip */}
      <section
        aria-label={`${appName} escape mission status`}
        className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)]/90 px-3 py-2 backdrop-blur sm:px-4 sm:py-2.5"
      >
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
            {squadPlayerName ? (
              <div className="flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-200">
                <span className="text-white/60">Squad:</span>
                <span className="font-bold">{squadPlayerName}</span>
              </div>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-pressed={!isMuted}
              aria-label="Toggle sound effects"
              onClick={handleToggleAudio}
              className="min-h-[40px] whitespace-nowrap rounded-full border border-[var(--md-sys-color-outline-variant)] px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:border-[var(--md-sys-color-outline)] hover:text-[var(--md-sys-color-on-surface)]"
            >
              {isMuted ? "SFX Off" : "SFX On"}
            </button>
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
              href={onExitRoom || isAtariEmbedded ? undefined : backHref}
              onClick={isAtariEmbedded && !onExitRoom ? () => window.ChronosAtari?.exitArcade() : onExitRoom}
              variant="outlined"
              size="md"
              className="shrink-0 whitespace-nowrap"
            >
              {isAtariEmbedded && !onExitRoom ? "← Exit Arcade" : "← Museum Hub"}
            </M3Button>
          </div>
        </div>
      </section>

      {/* Main split-screen: stacked on mobile/portrait iPad, side-by-side on PC */}
      <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-[1.5fr_1fr] xl:grid-cols-[1.6fr_1fr] lg:items-start">
        {/* 3D Museum Room Stage — intentionally free of Material Design 3 chrome */}
        <section className={isFullscreen ? "flex flex-col overflow-hidden border border-[var(--md-sys-color-outline-variant)] bg-[#05080f] shadow-[0_0_60px_-25px_rgba(56,189,248,0.5)] lg:sticky lg:top-0" : "flex flex-col overflow-hidden border border-[var(--md-sys-color-outline-variant)] bg-[#05080f] shadow-[0_0_60px_-25px_rgba(56,189,248,0.5)] lg:sticky lg:top-20"}>
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#05080f]/90 px-3 py-2 sm:px-4 sm:py-2.5">
            <span className="whitespace-nowrap font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-white/50">
              <span className="sm:hidden">3D Room</span>
              <span className="hidden sm:inline">Wing 04 · 3D Vault Room</span>
            </span>
            <div className="flex items-center gap-1">
              {CAMERA_MODES.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => handleSetCameraMode(mode.id)}
                  className={`h-8 whitespace-nowrap border px-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors sm:px-2.5 ${cameraMode === mode.id ? "border-cyan-400/60 bg-cyan-400/15 text-white" : "border-white/10 text-white/45 hover:text-white/80"}`}
                >
                  <span className="sm:hidden">{mode.short}</span>
                  <span className="hidden sm:inline">{mode.full}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-pressed={isFullscreen}
                aria-label="Toggle fullscreen mode"
                className={`inline-flex h-8 whitespace-nowrap touch-none select-none items-center justify-center border px-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors sm:px-2.5 ${isFullscreen ? "border-cyan-400/60 bg-cyan-400/15 text-white" : "border-white/10 text-white/45 hover:text-white/80"}`}
                style={{ WebkitTouchCallout: "none" }}
                onContextMenu={(e) => e.preventDefault()}
              >
                <span className="sm:hidden">{isFullscreen ? "Exit" : "Full"}</span>
                <span className="hidden sm:inline">{isFullscreen ? "Exit Full" : "Fullscreen"}</span>
              </button>
            </div>
          </div>

          {/* 3D Canvas Container + Walkable Touch D-Pad + Proximity Interact */}
          <div className={isFullscreen ? "relative h-[340px] sm:h-[420px] md:h-[460px] lg:h-[calc(100dvh-204px)] lg:min-h-[480px] lg:max-h-[820px] w-full overflow-hidden" : "relative h-[340px] sm:h-[420px] md:h-[460px] lg:h-[calc(100dvh-260px)] lg:min-h-[480px] lg:max-h-[820px] w-full overflow-hidden"}>
            <MuseumCipherRoom3D
              activePuzzleId={activePuzzleId}
              solvedIds={solvedIds}
              cameraMode={cameraMode}
              phase={phase}
              feedbackStatus={feedback.status}
              mobileMoveRef={mobileMoveRef}
              playerPoseRef={playerPoseRef}
              createCharacter={createCharacter}
              onSelectPuzzle={handleSelectPuzzle}
              onNearbyPuzzleChange={setNearbyPuzzleId}
              onInteractPuzzle={handleSelectPuzzle}
            />
            <RoomMinimap playerPoseRef={playerPoseRef} solvedIds={solvedIds} activePuzzleId={activePuzzleId} />

            {/* Touch / Mouse Walk D-Pad (non-M3 sharp dark pad) */}
            <div
              className="absolute bottom-3 left-3 z-10 grid grid-cols-3 gap-1 select-none"
              aria-label="Character movement controls"
            >
              {[
                { cell: null, symbol: null, label: null },
                { cell: "fwd", symbol: "\u25B2", label: "Walk forward", x: 0, z: -1 },
                { cell: null, symbol: null, label: null },
                { cell: "left", symbol: "\u25C0", label: "Walk left", x: -1, z: 0 },
                { cell: "back", symbol: "\u25BC", label: "Walk backward", x: 0, z: 1 },
                { cell: "right", symbol: "\u25B6", label: "Walk right", x: 1, z: 0 },
              ].map((item, i) =>
                item.cell ? (
                  <DPadButton key={i} symbol={item.symbol} label={item.label} x={item.x} z={item.z} setMoveDir={setMoveDir} />
                ) : (
                  <span key={i} />
                )
              )}
            </div>

            {/* Proximity Prompt when standing near a 3D station */}
            {nearbyPuzzle && (phase !== "victory" || inspectSolvedStations) ? (
              <div className="absolute bottom-3 right-3 z-10">
                <button
                  type="button"
                  onClick={() => handleSelectPuzzle(nearbyPuzzle.id)}
                  className="border border-cyan-400/70 bg-[#05080f]/90 min-h-[44px] min-w-[132px] px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-200 backdrop-blur transition-colors hover:bg-cyan-400/20 flex items-center justify-center"
                >
                  [E] Open {nearbyPuzzle.year} Node
                </button>
              </div>
            ) : null}
          </div>

          {/* Bottom Bar */}
          <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#05080f]/85 px-3 py-2 sm:gap-3 sm:px-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
              <span className="sm:hidden">D-Pad / Tap floor to walk</span>
              <span className="hidden sm:inline">
                WASD / Tap floor to walk &middot; Click exhibit or press E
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
        <aside className={`flex min-w-0 flex-col gap-3 sm:gap-4 ${isFullscreen ? "lg:max-h-[calc(100dvh-105px)] lg:overflow-y-auto lg:pr-1" : "lg:max-h-[calc(100dvh-145px)] lg:overflow-y-auto lg:pr-1"}`}>
          {showConsole ? (
            <>
              {phase === "victory" ? (
                <VictoryOverlay
                  appName={appName}
                  elapsedSeconds={elapsedSeconds}
                  attempts={attempts}
                  solvedCount={solvedIds.length}
                  backHref={backHref}
                  onReplay={handleReset}
                  onExitRoom={onExitRoom}
                  showStations={inspectSolvedStations}
                  onToggleStations={() =>
                    setInspectSolvedStations((previous) => !previous)
                  }
                />
              ) : null}

              {phase !== "victory" || inspectSolvedStations ? (
                <>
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
              ) : null}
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
                    Enter Walkable 3D Room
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
          {auditLogs.length > 0 ? <VaultAuditLog entries={auditLogs} /> : null}
        </aside>
      </div>
    </div>
  );
}