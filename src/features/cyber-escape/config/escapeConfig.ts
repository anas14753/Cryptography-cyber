export type PuzzleId = 1 | 2 | 3;

export type EraYear = "2006" | "2026" | "2046";

export type ToolType = "base64" | "caesar" | "sha256";

export interface EscapePuzzleConfig {
  id: PuzzleId;
  year: EraYear;
  title: string;
  category: string;
  eraColor: string;
  toolType: ToolType;
  artifactPayload: string;
  candidates?: string[];
  prompt: string;
  inputLabel: string;
  inputPlaceholder: string;
  hint: string;
}

export const DEFAULT_APP_NAME =
  process.env.NEXT_PUBLIC_APP_NAME || "ChronoMuseum 2006-2046";

export function formatVictoryFlag(appName: string = DEFAULT_APP_NAME): string {
  const sanitized = appName
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

  return `FLAG{${sanitized}_secured}`;
}

const ESCAPE_PUZZLES: EscapePuzzleConfig[] = [
  {
    id: 1,
    year: "2006",
    title: "Encoding Node",
    category: "Cryptography · Base64",
    eraColor: "var(--era-2006)",
    toolType: "base64",
    artifactPayload: "dGhlIHBhc3N3b3JkIGlzIE9QRU5TRVNBTUU=",
    prompt:
      "Intercepted 2006 museum relay packet. Decode the payload and submit the recovered password token.",
    inputLabel: "Recovered Token",
    inputPlaceholder: "Enter decoded password...",
    hint: "This intercepted payload ends with = padding like Base64. Try decoding it in the Base64 Scratchpad.",
  },
  {
    id: 2,
    year: "2026",
    title: "Classical Cipher Node",
    category: "Cryptography · Caesar Shift",
    eraColor: "var(--era-2026)",
    toolType: "caesar",
    artifactPayload: "YMJ FHHJXX HTIJ NX STAF-42",
    prompt:
      "Intercepted 2026 cipher transmission (letters shifted by a fixed offset, digits unchanged). Decrypt the message and submit the access code (format: WORD-NN).",
    inputLabel: "Access Code",
    inputPlaceholder: "e.g. CODE-00",
    hint: "Use the interactive Caesar Shift Wheel to rotate the alphabet backward until readable English words appear.",
  },
  {
    id: 3,
    year: "2046",
    title: "Cryptographic Integrity Core",
    category: "Cryptography · SHA-256 Audit",
    eraColor: "var(--era-2046)",
    toolType: "sha256",
    artifactPayload:
      "32a7aa80990d229b9b2192a62747303cedbac9c2eeed545680e742d6271f91bc",
    candidates: [
      "horizon-06",
      "supnum-aman-26",
      "museum-key-9",
      "vault-delta-4",
      "cipher-zero-1",
    ],
    prompt:
      "Simulated 2046 audit log: one legacy unsalted SHA-256 digest leaked alongside five candidate passphrases. Find which passphrase produces this exact SHA-256 digest.",
    inputLabel: "Matching Passphrase",
    inputPlaceholder: "Enter matching passphrase...",
    hint: "Hash each candidate passphrase in the SHA-256 Hash Lab to see which one matches the target digest.",
  },
];

export const ESCAPE_CONFIG = {
  wingTitle: "Cyber Escape Challenge",
  wingSubtitle: "Wing 04 · Cryptography Vault (2006–2046)",
  missionStory:
    "An unknown attacker has sealed the 2046 Digital Humanity Archive inside Wing 04 of ChronoMuseum 2006–2046. The vault fractured the security chain, scattering three cryptographic locks across the 2006, 2026, and 2046 exhibits. As the museum's security analyst, you must reconstruct each era's sequence to reopen the archive. Restore the timeline before the fracture becomes permanent.",
  victoryTitle: "2046 Humanity Archive Restored",
  victoryMessage:
    "Congratulations, analyst — the 2046 Humanity Archive is online again and ChronoMuseum 2006–2046 is secure. Your work across the entire 2006–2046 evolution timeline has sealed the breach and preserved humanity's recorded history.",
  puzzles: ESCAPE_PUZZLES,
};
