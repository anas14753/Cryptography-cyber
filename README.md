# ChronoMuseum 2006–2046 — Cyber Escape Challenge

> **Nuit de l'Info** · **AMAN Technologies / SupNum Sponsor Challenge**  
> **Wing 04 · Walkable 3D Cryptography Museum Vault (`2006 → 2046`)**

A modular, responsive **Next.js 16.5 + Three.js** cryptographic escape-game wing built to plug directly into the main **ChronoMuseum 2006–2046 (*Humanity Evolution Museum*)** application — featuring a walkable 3D gallery, built-in crypto workbenches, server-side SHA-256 verification, rate limiting, live radar & audit telemetry, and zero leaked answers in client code.

---

## Key Features

- **Walkable 3D Gallery (`Three.js ^0.187.0`):**
  - Expanded `30×28` metallic gallery with collision avoidance (`ROOM_COLLIDERS`), procedural `CanvasTexture` era plaques, and individual 3D Vault rings locking in emerald as each era is solved.
  - **PC Cockpit & Native Fullscreen:** Full-width split-screen desktop cockpit with `WASD` / `Arrow Keys`, tap-to-walk floor marker, proximity `[E]` interaction, `Follow` / `Overview` / `Focus Node` cameras, and one-click **`Fullscreen` / `Exit Full`** (`Escape` supported).
  - **Phone & iPad Touch Ergonomics:** `44×44px` anti-callout touch D-pad, tap-floor walking, and `44px` tap prompts tested cleanly across `390×844` (Mobile) and `768×1024` (iPad).
- **3 Era Puzzles + Interactive Labs (`2006 → 2026 → 2046`):**
  1. **2006 · Encoding Node (`Base64Scratchpad.tsx`):** Decode UTF-8 intercepted Base64 relay packets.
  2. **2026 · Classical Cipher Node (`CaesarShiftWheel.tsx`):** Interactive `0–25` backward shift slider, `-1`/`+1` step controls, and live `C→P` alphabet map.
  3. **2046 · Cryptographic Integrity Core (`Sha256HashLab.tsx`):** Real Web Crypto (`crypto.subtle.digest`) SHA-256 hashing across 5 candidates or custom strings with `N/64` avalanche comparison.
  - Contextual **Reveal Hint** unlocks automatically after 2 wrong attempts per node.
- **PRO Cybersecurity & Game Engineering (`P1 → P5`):**
  - **Zero Client Secrets + Server Verification (`POST /api/escape/check`):** Server-only SHA-256 digests compared via `node:crypto` `timingSafeEqual`.
  - **Anti-Brute-Force Rate Limiter (`HTTP 429`):** Per-IP sliding window (`20 req / 60s`) with `Retry-After` and non-penalizing cooldown feedback.
  - **Tactical `RADAR` Minimap + 3D Unlock VFX:** Top-left SVG radar (`requestAnimationFrame` on `playerPoseRef`), 36-particle emerald unlock burst, and explorer celebration hop.
  - **Procedural Web Audio (`escapeAudio.ts`):** Zero-asset `AudioContext` sound cues (`SFX On / SFX Off` persisted in `localStorage`).
  - **Victory Debrief (`VictoryOverlay.tsx`) & Vault IDS Log (`VaultAuditLog.tsx`):** Dynamic `FLAG{<APP_NAME>_secured}`, speedrun **Personal Best** (`NEW RECORD`), collapsible **`Security Lessons (2006–2046)`**, and reverse-chronological sanitized security audit trail.

---

## Quick Start (Local Development)

```bash
git clone https://github.com/anas14753/Cryptography-cyber.git
cd Cryptography-cyber
npm install
npm run dev
```

Open:
- **Museum Hub:** `http://localhost:3000`
- **Cyber Escape Challenge Room:** `http://localhost:3000/cyber-escape-challenge`

### Optional Environment Variable
No secrets or env vars are required to run locally or deploy on Vercel. Optionally override the Victory Flag app name:

```env
NEXT_PUBLIC_APP_NAME="ChronoMuseum 2006-2046"
```

---

## Tech Stack

- **Framework:** Next.js `16.5.0` (App Router, Turbopack), React `19.3.1`, TypeScript `^5`
- **Styling:** Tailwind CSS `4.3.3` + Material Design 3 dark tokens (outer shell/Hub) & sharp dark terminal HUD (3D & crypto labs)
- **3D Engine:** Pure `three` `^0.187.0` + `@types/three` (SSR disabled cleanly via `next/dynamic`)
- **Backend Verification:** Node.js `node:crypto` (`createHash("sha256")`, `timingSafeEqual`)

---

## Repository Structure

```text
src/
├── app/
│   ├── page.tsx                                # ChronoMuseum Hub (M3)
│   ├── cyber-escape-challenge/page.tsx         # Full-width Cyber Escape Room route
│   └── api/escape/check/route.ts               # Server SHA-256 verifier + 429 rate limiter
├── components/
│   ├── layout/                                 # MuseumHeader & MuseumFooter
│   └── m3/                                     # M3Button & M3Card
└── features/cyber-escape/
    ├── config/escapeConfig.ts                  # Story, eras, hints, candidates, flag formatter
    ├── hooks/useEscapeGame.ts                  # Game state, timer, localStorage, 429 handling
    ├── utils/escapeAudio.ts                    # Web Audio API sound synthesizer
    └── components/
        ├── CyberEscapeRoomStage.tsx            # Cockpit layout, fullscreen, D-pad & HUD wiring
        ├── three/                              # MuseumCipherRoom3D, roomSceneBuilder, characterRig, RoomMinimap
        ├── tools/                              # Base64Scratchpad, CaesarShiftWheel, Sha256HashLab
        └── hud/                                # PuzzleTerminalHUD, VictoryOverlay, VaultAuditLog
```

---

## Main Project Leader Integration Guide

To mount **Cyber Escape Challenge** inside the main Museum application:

1. Copy `src/features/cyber-escape/`, `src/app/api/escape/check/route.ts`, and `src/components/m3/` into the main Next.js repository (with `three` and `@types/three` installed).
2. Mount `<CyberEscapeRoomStage />` on your `"Cyber Escape Challenge"` route or room view, passing the main Museum's character via `createCharacter`:

```tsx
import CyberEscapeRoomStage from "@/features/cyber-escape/components/CyberEscapeRoomStage";

export default function Wing04EscapePage() {
  return (
    <CyberEscapeRoomStage
      appName="ChronoMuseum 2006-2046"
      backHref="/"
      createCharacter={() => createMainMuseumCharacter()}
      onExitRoom={() => router.push("/")}
    />
  );
}
```

See [characterRig.ts](src/features/cyber-escape/components/three/characterRig.ts) for the `CharacterRigHandle` interface (`group`, `updateAnimation(isMoving, speed, delta)`, optional `triggerCelebrate`, optional `dispose`).

---

## Verification & Reports

```bash
npx tsc --noEmit
npm run lint
npm run build
```

- **Detailed Markdown Report:** [PROJECT_REPORT.md](PROJECT_REPORT.md)
- **PDF Presentation Report:** [ChronoMuseum_Cyber_Escape_Report.pdf](ChronoMuseum_Cyber_Escape_Report.pdf)
