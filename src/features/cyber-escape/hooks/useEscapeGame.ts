"use client";

import { useCallback, useEffect, useState } from "react";

import type { PuzzleId } from "../config/escapeConfig";

export type EscapePhase = "intro" | "playing" | "victory";

export type FeedbackStatus = "idle" | "checking" | "correct" | "wrong" | "error";

export interface EscapeFeedback {
  status: FeedbackStatus;
  message: string;
  puzzleId: PuzzleId | null;
}

export interface EscapeGameState {
  phase: EscapePhase;
  activePuzzleId: PuzzleId;
  solvedIds: PuzzleId[];
  attempts: Record<PuzzleId, number>;
  hintsRevealed: Record<PuzzleId, boolean>;
  feedback: EscapeFeedback;
  elapsedSeconds: number;
  hydrated: boolean;
}

const STORAGE_KEY = "chrono_museum_escape_v1";
const PUZZLE_IDS: PuzzleId[] = [1, 2, 3];

const IDLE_FEEDBACK: EscapeFeedback = {
  status: "idle",
  message: "",
  puzzleId: null,
};

function createAttempts(): Record<PuzzleId, number> {
  return { 1: 0, 2: 0, 3: 0 };
}

function createHints(): Record<PuzzleId, boolean> {
  return { 1: false, 2: false, 3: false };
}

function isPuzzleId(value: unknown): value is PuzzleId {
  return value === 1 || value === 2 || value === 3;
}

function isPhase(value: unknown): value is EscapePhase {
  return value === "intro" || value === "playing" || value === "victory";
}

interface PersistedState {
  phase: EscapePhase;
  activePuzzleId: PuzzleId;
  solvedIds: PuzzleId[];
  attempts: Record<PuzzleId, number>;
  hintsRevealed: Record<PuzzleId, boolean>;
  elapsedSeconds: number;
}

function readPersistedState(): PersistedState | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;

    const record = parsed as Record<string, unknown>;

    const solvedIds = Array.isArray(record.solvedIds)
      ? Array.from(
          new Set(record.solvedIds.filter(isPuzzleId)),
        )
      : [];

    const attempts = createAttempts();
    if (record.attempts && typeof record.attempts === "object") {
      const stored = record.attempts as Record<string, unknown>;
      for (const id of PUZZLE_IDS) {
        const value = stored[String(id)];
        if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
          attempts[id] = Math.floor(value);
        }
      }
    }

    const hintsRevealed = createHints();
    if (record.hintsRevealed && typeof record.hintsRevealed === "object") {
      const stored = record.hintsRevealed as Record<string, unknown>;
      for (const id of PUZZLE_IDS) {
        hintsRevealed[id] = stored[String(id)] === true;
      }
    }

    const elapsedSeconds =
      typeof record.elapsedSeconds === "number" &&
      Number.isFinite(record.elapsedSeconds) &&
      record.elapsedSeconds >= 0
        ? Math.floor(record.elapsedSeconds)
        : 0;

    return {
      phase: isPhase(record.phase) ? record.phase : "intro",
      activePuzzleId: isPuzzleId(record.activePuzzleId)
        ? record.activePuzzleId
        : 1,
      solvedIds,
      attempts,
      hintsRevealed,
      elapsedSeconds,
    };
  } catch {
    return null;
  }
}

export function formatElapsed(seconds: number): string {
  const safeSeconds = Number.isFinite(seconds) && seconds > 0
    ? Math.floor(seconds)
    : 0;
  const minutes = Math.floor(safeSeconds / 60);
  const remaining = safeSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

export function useEscapeGame() {
  const [phase, setPhase] = useState<EscapePhase>("intro");
  const [activePuzzleId, setActivePuzzleId] = useState<PuzzleId>(1);
  const [solvedIds, setSolvedIds] = useState<PuzzleId[]>([]);
  const [attempts, setAttempts] = useState<Record<PuzzleId, number>>(
    createAttempts,
  );
  const [hintsRevealed, setHintsRevealed] =
    useState<Record<PuzzleId, boolean>>(createHints);
  const [feedback, setFeedback] = useState<EscapeFeedback>(IDLE_FEEDBACK);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const persisted = readPersistedState();

    queueMicrotask(() => {
      if (persisted) {
        setPhase(persisted.phase);
        setActivePuzzleId(persisted.activePuzzleId);
        setSolvedIds(persisted.solvedIds);
        setAttempts(persisted.attempts);
        setHintsRevealed(persisted.hintsRevealed);
        setElapsedSeconds(persisted.elapsedSeconds);
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;

    const snapshot: PersistedState = {
      phase,
      activePuzzleId,
      solvedIds,
      attempts,
      hintsRevealed,
      elapsedSeconds,
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Storage may be unavailable (private mode, quota); ignore safely.
    }
  }, [
    hydrated,
    phase,
    activePuzzleId,
    solvedIds,
    attempts,
    hintsRevealed,
    elapsedSeconds,
  ]);

  useEffect(() => {
    if (phase !== "playing") return;

    const interval = window.setInterval(() => {
      setElapsedSeconds((previous) => previous + 1);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [phase]);

  const startMission = useCallback(() => {
    setPhase("playing");
    setFeedback(IDLE_FEEDBACK);
  }, []);

  const selectPuzzle = useCallback((id: PuzzleId) => {
    setActivePuzzleId(id);
    setFeedback(IDLE_FEEDBACK);
  }, []);

  const revealHint = useCallback(
    (id: PuzzleId) => {
      const unlocked =
        (attempts[id] ?? 0) >= 2 || solvedIds.includes(id);
      if (!unlocked) return;

      setHintsRevealed((previous) => {
        if (previous[id]) return previous;
        return { ...previous, [id]: true };
      });
    },
    [attempts, solvedIds],
  );

  const submitAnswer = useCallback(
    async (id: PuzzleId, answer: string) => {
      const trimmed = answer.trim();
      if (!trimmed) {
        setFeedback({
          status: "error",
          message: "Enter an answer before submitting.",
          puzzleId: id,
        });
        return;
      }

      setFeedback({
        status: "checking",
        message: "Verifying against vault security...",
        puzzleId: id,
      });

      try {
        const response = await fetch("/api/escape/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ puzzleId: id, answer: trimmed }),
        });

        if (response.status === 429) {
          let waitSeconds = 0;

          try {
            const payload = (await response.json()) as {
              retryAfterSeconds?: unknown;
            };
            if (
              payload &&
              typeof payload.retryAfterSeconds === "number" &&
              Number.isFinite(payload.retryAfterSeconds)
            ) {
              waitSeconds = Math.max(0, Math.ceil(payload.retryAfterSeconds));
            }
          } catch {
            // Missing or non-JSON body; fall back to the Retry-After header.
          }

          if (waitSeconds === 0) {
            const header = response.headers.get("Retry-After");
            const parsed = header ? Number.parseInt(header, 10) : Number.NaN;
            if (Number.isFinite(parsed) && parsed > 0) {
              waitSeconds = parsed;
            }
          }

          setFeedback({
            status: "error",
            message:
              waitSeconds > 0
                ? `Too many verification attempts — wait ${waitSeconds}s before trying again.`
                : "Too many verification attempts — please wait a moment before trying again.",
            puzzleId: id,
          });
          return;
        }

        if (!response.ok) {
          setFeedback({
            status: "error",
            message: `Verification service unavailable (HTTP ${response.status}). Please try again.`,
            puzzleId: id,
          });
          return;
        }

        const data = (await response.json()) as { correct?: boolean };

        if (data.correct === true) {
          const nextSolved = solvedIds.includes(id)
            ? solvedIds
            : [...solvedIds, id];

          setSolvedIds(nextSolved);
          setFeedback({
            status: "correct",
            message: "Access granted — cryptographic lock released.",
            puzzleId: id,
          });

          if (nextSolved.length >= PUZZLE_IDS.length) {
            setPhase("victory");
          } else {
            const nextPuzzle = PUZZLE_IDS.find(
              (puzzleId) => !nextSolved.includes(puzzleId),
            );
            if (nextPuzzle !== undefined) {
              setActivePuzzleId(nextPuzzle);
            }
            setPhase("playing");
          }
          return;
        }

        setAttempts((previous) => ({
          ...previous,
          [id]: (previous[id] ?? 0) + 1,
        }));
        setFeedback({
          status: "wrong",
          message: "Access denied — that token did not unlock this node.",
          puzzleId: id,
        });
      } catch {
        setFeedback({
          status: "error",
          message: "Network error while contacting the verification service.",
          puzzleId: id,
        });
      }
    },
    [solvedIds],
  );

  const resetMission = useCallback(() => {
    setPhase("intro");
    setActivePuzzleId(1);
    setSolvedIds([]);
    setAttempts(createAttempts());
    setHintsRevealed(createHints());
    setFeedback(IDLE_FEEDBACK);
    setElapsedSeconds(0);

    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage failures on reset.
      }
    }
  }, []);

  return {
    phase,
    activePuzzleId,
    solvedIds,
    attempts,
    hintsRevealed,
    feedback,
    elapsedSeconds,
    hydrated,
    startMission,
    selectPuzzle,
    revealHint,
    submitAnswer,
    resetMission,
  };
}
