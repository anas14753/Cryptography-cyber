"use client";

import { useEffect, useMemo, useState } from "react";

interface Sha256HashLabProps {
  targetDigest: string;
  candidates: string[];
  onUseMatch?: (value: string) => void;
}

function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let hex = "";
  for (let index = 0; index < bytes.length; index += 1) {
    hex += bytes[index].toString(16).padStart(2, "0");
  }
  return hex;
}

async function sha256Hex(text: string): Promise<string> {
  const digestBuffer = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return toHex(digestBuffer);
}

function countMatchingHexPositions(
  digest: string,
  target: string,
): { matched: number; total: number } {
  if (!digest) return { matched: 0, total: 0 };

  const total = Math.max(digest.length, target.length);
  let matched = 0;
  for (let index = 0; index < total; index += 1) {
    if (digest[index] === target[index]) matched += 1;
  }
  return { matched, total };
}

export default function Sha256HashLab({
  targetDigest,
  candidates,
  onUseMatch,
}: Sha256HashLabProps) {
  const [inputText, setInputText] = useState("");
  const [computedDigest, setComputedDigest] = useState("");

  useEffect(() => {
    if (!inputText) return;

    let cancelled = false;

    void sha256Hex(inputText)
      .then((hex) => {
        if (!cancelled) setComputedDigest(hex);
      })
      .catch(() => {
        if (!cancelled) setComputedDigest("");
      });

    return () => {
      cancelled = true;
    };
  }, [inputText]);

  const activeDigest = inputText ? computedDigest : "";
  const normalizedTarget = useMemo(
    () => targetDigest.trim().toLowerCase(),
    [targetDigest],
  );

  const avalanche = countMatchingHexPositions(activeDigest, normalizedTarget);

  const hasMatch =
    activeDigest.length > 0 && activeDigest === normalizedTarget;

  const displayDigest = activeDigest || `\u00b7`.repeat(64);

  return (
    <div className="border border-white/15 bg-[#05080f]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-[#09111e] px-3 py-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-emerald-300/80">
          SHA-256 Hash Lab
        </span>
        <button
          type="button"
          onClick={() => setInputText("")}
          className="border border-white/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/50 transition-colors hover:border-white/30 hover:text-white/80"
        >
          Clear
        </button>
      </div>

      <div className="flex flex-col gap-2.5 p-3">
        {candidates.length > 0 ? (
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
              Candidate Passphrases
            </span>
            <div className="flex flex-wrap gap-1.5">
              {candidates.map((candidate) => {
                const isActive = candidate === inputText;
                return (
                  <button
                    key={candidate}
                    type="button"
                    onClick={() => setInputText(candidate)}
                    className={`border px-2.5 py-1 font-mono text-[11px] tracking-[0.08em] transition-colors ${
                      isActive
                        ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-200"
                        : "border-white/15 bg-[#09111e] text-white/60 hover:border-emerald-400/40 hover:text-emerald-200"
                    }`}
                  >
                    {candidate}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <label
          htmlFor="sha256-hash-input"
          className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45"
        >
          Passphrase Under Audit
        </label>
        <input
          id="sha256-hash-input"
          type="text"
          value={inputText}
          onChange={(event) => setInputText(event.target.value)}
          spellCheck={false}
          autoComplete="off"
          placeholder="Type or select a passphrase to hash..."
          className="w-full border border-white/15 bg-[#09111e] px-3 py-2 font-mono text-xs text-emerald-100 outline-none placeholder:text-white/25 focus:border-emerald-400/60"
        />

        <div className="border border-white/15 bg-[#09111e] px-3 py-2">
          <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">
            Computed Digest
          </div>
          <pre
            className={`m-0 whitespace-pre-wrap break-all font-mono text-xs leading-relaxed ${
              activeDigest ? "text-emerald-300" : "text-white/25"
            }`}
          >
            {displayDigest}
          </pre>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border border-white/15 bg-[#09111e] px-3 py-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
            Avalanche Comparison
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-bold tabular-nums text-white/70">
              {avalanche.matched} / {avalanche.total}
            </span>
            <span
              className={`border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] ${
                hasMatch
                  ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-300"
                  : "border-white/20 text-white/45"
              }`}
            >
              {hasMatch ? "MATCH CONFIRMED" : "NO MATCH"}
            </span>
          </div>
        </div>

        {hasMatch && onUseMatch ? (
          <button
            type="button"
            onClick={() => onUseMatch(inputText)}
            className="self-start border border-emerald-400/50 bg-emerald-400/10 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300 transition-colors hover:border-emerald-300 hover:text-white"
          >
            Fill Matching Passphrase
          </button>
        ) : null}
      </div>
    </div>
  );
}