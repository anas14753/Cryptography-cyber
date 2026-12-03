"use client";

import { useMemo, useState } from "react";

interface CaesarShiftWheelProps {
  samplePayload: string;
}

function shiftBackward(text: string, shift: number): string {
  const offset = ((shift % 26) + 26) % 26;
  return text.replace(/[a-zA-Z]/g, (char) => {
    const base = char >= "a" && char <= "z" ? 97 : 65;
    const code = char.charCodeAt(0) - base;
    return String.fromCharCode(((code - offset + 26) % 26) + base);
  });
}

export default function CaesarShiftWheel({
  samplePayload,
}: CaesarShiftWheelProps) {
  const [cipherText, setCipherText] = useState("");
  const [shift, setShift] = useState(0);

  const decoded = useMemo(() => {
    if (!cipherText.trim()) return "";
    return shiftBackward(cipherText, shift);
  }, [cipherText, shift]);

  const mappingPreview = useMemo(() => {
    const samples = ["A", "B", "C", "X", "Y", "Z"];
    return samples
      .map((plain) => {
        const cipherChar = String.fromCharCode(
          ((plain.charCodeAt(0) - 65 + shift) % 26) + 65,
        );
        return `${cipherChar}\u2192${plain}`;
      })
      .join(" \u00b7 ");
  }, [shift]);

  return (
    <div className="border border-white/15 bg-[#05080f]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-[#09111e] px-3 py-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-violet-300/80">
          Caesar Shift Lab
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCipherText(samplePayload)}
            className="border border-violet-400/35 bg-violet-400/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-violet-200 transition-colors hover:border-violet-300 hover:text-white"
          >
            Load 2026 Cipher
          </button>
          <button
            type="button"
            onClick={() => {
              setCipherText("");
              setShift(0);
            }}
            className="border border-white/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/50 transition-colors hover:border-white/30 hover:text-white/80"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 p-3">
        <label
          htmlFor="caesar-cipher-input"
          className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45"
        >
          Encrypted Transmission
        </label>
        <textarea
          id="caesar-cipher-input"
          value={cipherText}
          onChange={(event) => setCipherText(event.target.value)}
          spellCheck={false}
          autoComplete="off"
          placeholder="Paste or load ciphertext..."
          className="min-h-[60px] w-full resize-y border border-white/15 bg-[#09111e] px-3 py-2 font-mono text-xs leading-relaxed text-violet-100 outline-none placeholder:text-white/25 focus:border-violet-400/60"
        />

        <div className="flex flex-col gap-2 border border-white/15 bg-[#09111e] p-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="caesar-shift-slider"
              className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50"
            >
              Backward Shift Wheel
            </label>
            <span className="border border-violet-400/40 bg-violet-400/10 px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-violet-200">
              Shift: -{shift}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Decrease Caesar shift"
              onClick={() => setShift((prev) => (prev + 25) % 26)}
              className="h-8 w-9 shrink-0 border border-white/20 bg-[#05080f] font-mono text-xs text-white/80 transition-colors hover:border-violet-400/60 hover:text-white"
            >
              -1
            </button>
            <input
              id="caesar-shift-slider"
              type="range"
              min={0}
              max={25}
              value={shift}
              onChange={(event) => setShift(Number(event.target.value))}
              className="min-w-0 flex-1 accent-violet-400"
            />
            <button
              type="button"
              aria-label="Increase Caesar shift"
              onClick={() => setShift((prev) => (prev + 1) % 26)}
              className="h-8 w-9 shrink-0 border border-white/20 bg-[#05080f] font-mono text-xs text-white/80 transition-colors hover:border-violet-400/60 hover:text-white"
            >
              +1
            </button>
          </div>

          <div className="font-mono text-[10px] tracking-[0.12em] text-white/40">
            Map: {mappingPreview}
          </div>
        </div>

        <div className="border border-white/15 bg-[#09111e] px-3 py-2">
          <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">
            Decrypted Preview
          </div>
          <pre className="m-0 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-emerald-300">
            {decoded || "Load cipher and rotate the shift wheel..."}
          </pre>
        </div>
      </div>
    </div>
  );
}
