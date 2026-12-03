"use client";

import { useMemo, useState } from "react";

interface Base64ScratchpadProps {
  samplePayload: string;
}

export default function Base64Scratchpad({
  samplePayload,
}: Base64ScratchpadProps) {
  const [encodedInput, setEncodedInput] = useState("");

  const decoded = useMemo<string | null>(() => {
    const value = encodedInput.trim();
    if (!value) return "";
    try {
      const binary = atob(value);
      const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
      return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      return null;
    }
  }, [encodedInput]);

  return (
    <div className="border border-white/15 bg-[#05080f]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-[#09111e] px-3 py-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-white/55">
          Base64 Scratchpad
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEncodedInput(samplePayload)}
            className="border border-white/20 bg-white/5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/80 transition-colors hover:border-white/40 hover:text-white"
          >
            Load 2006 Packet
          </button>
          <button
            type="button"
            onClick={() => setEncodedInput("")}
            className="border border-white/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/50 transition-colors hover:border-white/30 hover:text-white/80"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 p-3">
        <label
          htmlFor="base64-payload-input"
          className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45"
        >
          Encoded Payload
        </label>
        <textarea
          id="base64-payload-input"
          value={encodedInput}
          onChange={(event) => setEncodedInput(event.target.value)}
          spellCheck={false}
          autoComplete="off"
          placeholder="Paste or edit a Base64 string..."
          className="min-h-[76px] w-full resize-y border border-white/15 bg-[#09111e] px-3 py-2 font-mono text-xs leading-relaxed text-cyan-100 outline-none placeholder:text-white/25 focus:border-cyan-400/60"
        />

        <div className="border border-white/15 bg-[#09111e] px-3 py-2">
          <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">
            Decoded Output
          </div>
          <pre
            className={`m-0 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed ${
              decoded === null ? "text-rose-400" : "text-emerald-300"
            }`}
          >
            {decoded === null
              ? "Invalid Base64 input"
              : decoded || "Awaiting payload..."}
          </pre>
        </div>
      </div>
    </div>
  );
}
