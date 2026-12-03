"use client";

import { useState } from "react";

export type AuditLevel = "info" | "success" | "warn" | "error";

export interface AuditLogEntry {
  id: number;
  time: string;
  node: string;
  event: string;
  level: AuditLevel;
}

const levelColors: Record<AuditLevel, string> = {
  info: "text-cyan-300",
  success: "text-emerald-300",
  warn: "text-amber-300",
  error: "text-rose-300",
};

interface VaultAuditLogProps {
  entries: AuditLogEntry[];
}

export default function VaultAuditLog({ entries }: VaultAuditLogProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-white/15 bg-[#05080f]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-2 bg-[#09111e] px-3 py-2 text-left transition-colors hover:bg-[#0d1728]"
      >
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-cyan-300/80">
          VAULT IDS AUDIT LOG
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
          {entries.length} events · {open ? "HIDE" : "SHOW"}
        </span>
      </button>
      {open && (
        <div className="max-h-40 overflow-y-auto border-t border-white/10 p-2.5 font-mono text-[11px]">
          {entries.slice().reverse().map((entry) => (
            <div key={entry.id} className="flex items-start gap-2 break-words">
              <span className={`whitespace-nowrap ${levelColors[entry.level]}`}>[{entry.level.toUpperCase()}]</span>
              <span className="break-all text-white/70">[{entry.time}]</span>
              <span className="break-all text-white/70">{entry.node}</span>
              <span className="break-all text-white/70">{entry.event}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}