"use client";

import { useState, type FormEvent } from "react";

import type { EscapePuzzleConfig, PuzzleId } from "../../config/escapeConfig";
import type { EscapeFeedback } from "../../hooks/useEscapeGame";
import Base64Scratchpad from "../tools/Base64Scratchpad";
import CaesarShiftWheel from "../tools/CaesarShiftWheel";
import Sha256HashLab from "../tools/Sha256HashLab";

interface PuzzleTerminalHUDProps {
  puzzle: EscapePuzzleConfig;
  puzzleNumber: number;
  totalPuzzles: number;
  isSolved: boolean;
  attempts: number;
  hintRevealed: boolean;
  feedback: EscapeFeedback;
  onSubmit: (puzzleId: PuzzleId, answer: string) => Promise<void>;
  onRevealHint: (puzzleId: PuzzleId) => void;
}

export default function PuzzleTerminalHUD({
  puzzle,
  puzzleNumber,
  totalPuzzles,
  isSolved,
  attempts,
  hintRevealed,
  feedback,
  onSubmit,
  onRevealHint,
}: PuzzleTerminalHUDProps) {
  const [inputValue, setInputValue] = useState("");

  const isChecking =
    feedback.status === "checking" && feedback.puzzleId === puzzle.id;
  const showFeedback =
    feedback.puzzleId === puzzle.id && feedback.status !== "idle";
  const hintUnlocked = attempts >= 2 || isSolved;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isChecking || isSolved) return;
    await onSubmit(puzzle.id, inputValue);
    setInputValue("");
  };

  const handleCopy = () => {
    void navigator.clipboard?.writeText(puzzle.artifactPayload);
  };

  const feedbackTone =
    feedback.status === "correct"
      ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
      : feedback.status === "wrong" || feedback.status === "error"
        ? "border-rose-400/40 bg-rose-500/10 text-rose-300"
        : "border-cyan-400/30 bg-cyan-400/10 text-cyan-200";

  return (
    <div className="border border-white/15 bg-[#05080f] text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-[#09111e] px-3 py-2">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-bold tabular-nums text-cyan-300">
            [0{puzzleNumber}/0{totalPuzzles}]
          </span>
          <span className="font-mono text-xs font-semibold tracking-wide text-white">
            {puzzle.year} &middot; {puzzle.title}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
            {puzzle.category}
          </span>
        </div>
        <span
          className={`border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] ${
            isSolved
              ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-300"
              : "border-white/20 text-white/45"
          }`}
        >
          {isSolved ? "UNLOCKED" : "LOCKED"}
        </span>
      </div>

      <div className="flex flex-col gap-3 p-3">
        <p className="m-0 font-mono text-xs leading-relaxed text-white/70">
          {puzzle.prompt}
        </p>

        <div className="border border-white/15 bg-[#09111e]">
          <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
              Intercepted Artifact
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="border border-white/20 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/60 transition-colors hover:border-white/40 hover:text-white"
            >
              Copy
            </button>
          </div>
          <pre className="m-0 overflow-x-auto whitespace-pre-wrap break-all px-3 py-2 font-mono text-xs text-amber-200/90">
            {puzzle.artifactPayload}
          </pre>
        </div>

        {puzzle.toolType === "base64" ? (
          <Base64Scratchpad samplePayload={puzzle.artifactPayload} />
        ) : puzzle.toolType === "caesar" ? (
          <CaesarShiftWheel samplePayload={puzzle.artifactPayload} />
        ) : (
          <Sha256HashLab
            targetDigest={puzzle.artifactPayload}
            candidates={puzzle.candidates ?? []}
            onUseMatch={(value) => setInputValue(value)}
          />
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <label
            htmlFor="escape-answer-input"
            className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45"
          >
            {puzzle.inputLabel}
          </label>
          <div className="flex items-stretch gap-2">
            <input
              id="escape-answer-input"
              type="text"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              placeholder={puzzle.inputPlaceholder}
              autoComplete="off"
              spellCheck={false}
              className="min-w-0 flex-1 border border-white/15 bg-[#09111e] px-3 py-2 font-mono text-xs text-white outline-none placeholder:text-white/25 focus:border-cyan-400/60"
            />
            <button
              type="submit"
              disabled={isChecking || isSolved}
              className="shrink-0 border border-cyan-400/50 bg-cyan-400/10 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-cyan-200 transition-colors hover:border-cyan-300 hover:text-white disabled:cursor-not-allowed disabled:border-white/15 disabled:bg-transparent disabled:text-white/30"
            >
              {isChecking ? "Verifying..." : isSolved ? "Unlocked" : "Submit"}
            </button>
          </div>
        </form>

        {showFeedback ? (
          <div
            className={`border px-3 py-2 font-mono text-xs ${feedbackTone}`}
            role="status"
          >
            {feedback.message}
          </div>
        ) : null}

        <div className="border-t border-white/10 pt-2">
          {!hintUnlocked ? (
            <p className="m-0 font-mono text-[11px] text-white/40">
              Hint unlocks after 2 failed attempts (attempts: {attempts}/2)
            </p>
          ) : hintRevealed ? (
            <div className="border border-amber-400/30 bg-amber-400/5 px-3 py-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-300/80">
                Hint
              </span>
              <p className="m-0 mt-1 font-mono text-xs leading-relaxed text-amber-100/90">
                {puzzle.hint}
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onRevealHint(puzzle.id)}
              className="border border-amber-400/40 bg-amber-400/5 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-amber-300 transition-colors hover:border-amber-300 hover:text-amber-100"
            >
              Reveal Hint
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
