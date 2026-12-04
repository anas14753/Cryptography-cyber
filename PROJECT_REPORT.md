# ChronoMuseum 2006–2046: Cyber Escape Challenge — Full Project Report

> **Event:** Nuit de l'Info · **Sponsor Challenge:** AMAN Technologies / SupNum  
> **Repository:** `https://github.com/anas14753/Cryptography-cyber.git` · **Branch:** `main` (`07995a8`)  
> **Companion PDF:** [`ChronoMuseum_Cyber_Escape_Report.pdf`](./ChronoMuseum_Cyber_Escape_Report.pdf)

---

## 1. Executive Summary & Challenge Alignment

This project implements **Wing 04 · Cryptography Vault (2006–2046)** for **ChronoMuseum 2006–2046** (*Humanity Evolution Museum*), engineered specifically for the **AMAN Technologies / SupNum Cyber Escape Challenge** while preserving full compatibility with the main Museum application.

- **Main-App Integration Ready:** Built as a self-contained feature module under `src/features/cyber-escape/` paired with the server Route Handler `src/app/api/escape/check/route.ts`. Exposes clean React props (`appName`, `backHref`, `createCharacter`, `onExitRoom`) so the **Main Project Leader** can drop it directly into the main Museum navigation and pass in the main Museum's walkable 3D character.
- **Zero Plain-Text Answers in Client Bundles:** Client code contains only mission narrative, intercepted ciphertext/digests, hints, and the 5 public SHA-256 candidate passphrases. All answer validation runs server-side using SHA-256 digests and constant-time comparison (`timingSafeEqual`).
- **Cohesive Dual Visual System:** Outer site chrome, navigation, Museum Hub, and Victory debrief use **Material Design 3 (M3)** dark tonal surfaces (`M3Card`, `M3Button`), while the WebGL 3D gallery, tactical radar minimap, and cryptographic workbenches use sharp dark terminal styling.

---

## 2. Technology Stack (`package.json`)

| Layer | Technology / Version | Purpose |
| :--- | :--- | :--- |
| Framework & Routing | `next` `16.5.0` (App Router, Turbopack) | Pages `/`, `/cyber-escape-challenge`, serverless `POST /api/escape/check` |
| UI Runtime | `react` `19.3.1`, `react-dom` `19.3.1` | Interactive terminal HUD, hydration-safe persistence, accessible workbenches |
| 3D WebGL Engine | `three` `^0.187.0`, `@types/three` `^0.187.0` | Procedural `30×28` walkable room, pedestals, Vault rings, avatar rig, burst VFX |
| Styling | `tailwindcss` `4.3.3` + CSS M3 Tokens | Responsive layout verified across Mobile (`390px`), iPad (`768px`), PC (`1280px`) |
| Cryptography | Node.js `node:crypto` & Web Crypto API | Server SHA-256 + `timingSafeEqual`; live browser `crypto.subtle.digest` |
| Quality Tooling | `typescript` `^5`, `eslint` `^10` (`eslint-config-next` `16.5.0`) | Strict static typing and React 19 hook rules |

---

## 3. Architecture Overview

```mermaid
flowchart LR
  Hub["/ (Museum Hub - M3)"] --> Stage["/cyber-escape-challenge (CyberEscapeRoomStage)"]
  Stage --> Room3D["MuseumCipherRoom3D (Three.js + characterRig)"]
  Room3D --> Radar["RoomMinimap (SVG RADAR via playerPoseRef)"]
  Stage --> HUD["PuzzleTerminalHUD"]
  HUD --> T1["2006: Base64Scratchpad"]
  HUD --> T2["2026: CaesarShiftWheel"]
  HUD --> T3["2046: Sha256HashLab (Web Crypto)"]
  Stage --> Audio["escapeAudio (Web Audio API)"]
  Stage --> IDS["VaultAuditLog (Sanitized Telemetry)"]
  Stage --> Victory["VictoryOverlay (Flag + Speedrun + Security Lessons)"]
  Stage -->|"POST /api/escape/check"| API["Server SHA-256 + timingSafeEqual + 429 Rate Limiter"]
```

---

## 4. Cryptography Mission & Interactive Labs (`2006 → 2046`)

Players explore **Wing 04** after a fracture seals the **2046 Digital Humanity Archive**. Hints unlock automatically after **2 wrong attempts** per station (`attempts >= 2` or once solved).

| Node | Era | Category | Interactive Workbench | Security Concept |
| :--- | :--- | :--- | :--- | :--- |
| **01** | `2006` | Base64 Encoding | `Base64Scratchpad.tsx` | UTF-8 Base64 decoding (`atob` + `TextDecoder`) of an intercepted relay packet |
| **02** | `2026` | Classical Cipher | `CaesarShiftWheel.tsx` | Interactive `0–25` backward shift slider, `-1`/`+1` controls, live `C→P` alphabet preview |
| **03** | `2046` | SHA-256 Audit | `Sha256HashLab.tsx` | 5 candidate passphrases + live custom input hashed via `crypto.subtle.digest`, `N/64` avalanche comparison, **Fill Matching Passphrase** on `64/64` match |

---

## 5. Walkable 3D Gallery & Pluggable Character Contract

- **Room Bounds & Collisions (`roomSceneBuilder.ts`):** Expanded `30×28` gallery (`x ∈ [-8.2, 8.2]`, `z ∈ [-6.1, 7.2]`) with cylindrical pedestal/Vault collision push-out (`ROOM_COLLIDERS`), procedural `CanvasTexture` era plaques (`01 // 2006`, `02 // 2026`, `03 // 2046`), and individual Vault ring lock-in per solved puzzle.
- **Controls (`MuseumCipherRoom3D.tsx`):**
  - **PC:** `WASD` / `Arrow Keys` (auto-ignored while typing in inputs/textareas), click-to-walk floor marker, and `E` / `Enter` interaction within `PROXIMITY_RADIUS = 2.45m`.
  - **Mobile / iPad:** Touch directional pad (`▲ ◀ ▼ ▶`), tap-floor walking, and `[E] Open <Year> Node` tap prompt (hidden during Victory unless inspecting terminals).
  - **Cameras:** `Follow` (third-person behind explorer), `Overview` (wide room with drag offset), and `Focus Node` (pedestal close-up).
- **Character Adapter (`characterRig.ts`):** Spawns `createDefaultExplorerRig()` (`1.75m` articulated Cyber-Analyst with walk swing & celebration hop) when no custom `createCharacter` factory is supplied.

---

## 6. PRO Engineering Enhancements (`Steps P1 → P5`)

| Step | Feature | Files Modified / Added | Key Implementation Details |
| :--- | :--- | :--- | :--- |
| **P1** | Server Rate Limiting (`HTTP 429`) | `route.ts`, `useEscapeGame.ts` | Per-IP sliding window (`20` requests / `60s`, bounded at `500` clients via `pruneStaleEntries`), `Retry-After` & `X-RateLimit-Remaining` headers, non-penalizing cooldown feedback on client `429`. |
| **P2** | Procedural Web Audio Engine | `escapeAudio.ts`, `CyberEscapeRoomStage.tsx` | Zero external audio files; lazy `AudioContext` on user interaction with `try/catch`; tone click, unlock chime, denied double-pulse, and victory chord; persisted `SFX On / SFX Off` toggle (`chrono_museum_escape_muted_v1`). |
| **P3** | Live Tactical Radar & 3D Unlock VFX | `RoomMinimap.tsx`, `MuseumCipherRoom3D.tsx`, `characterRig.ts` | Top-left SVG `RADAR` synced to `playerPoseRef` via `requestAnimationFrame` (zero React re-renders), station dots flipping `#6ee7b7` on solve, 36-particle emerald burst (`BURST_COUNT = 36`), explorer celebration hop. |
| **P4** | Speedrun Best & Security Lessons | `VictoryOverlay.tsx`, `CyberEscapeRoomStage.tsx` | Persists `{ bestTimeSeconds, cleanestRetries }` (`chrono_museum_escape_best_v1`) with single-line telemetry (`Clear Time`, `Restored`, `Retries`) and `NEW RECORD` badge; collapsible **Security Lessons (2006–2046)** covering Base64 vs AES-GCM, Caesar keyspace, and Argon2id + salt. |
| **P5** | Live Vault IDS Audit Log | `VaultAuditLog.tsx`, `CyberEscapeRoomStage.tsx` | Collapsible reverse-chronological security feed (`SESSION_START`, `TERMINAL_FOCUS`, `VERIFY_REQUEST`, `CHECK_200_OK`, `ACCESS_DENIED`, `GATEWAY_ALERT`, `ARCHIVE_OPEN`) storing zero user answers. |

---

## 7. Complete Verification & Audit Results

All checks passed on the latest repository build (`main @ 07995a8`):

| Check | Scope | Result |
| :--- | :--- | :--- |
| Typecheck | `npx tsc --noEmit` | Exit `0` (0 errors) |
| ESLint | `npm run lint` | Exit `0` (0 errors, 0 warnings) |
| Production Build | `npm run build` | Compiled in `370ms` · `6/6` pages built (`/`, `/_not-found`, `/api/escape/check`, `/cyber-escape-challenge`) |
| Client Bundle Scan | `.next/static/` JS files | `0 hits` for plain-text answers or server `ANSWER_DIGESTS` |
| HTTP Routes | `GET /`, `GET /cyber-escape-challenge` | Both `200 OK` |
| API & Rate-Limit Suite | 10 test cases + 21-request burst on `POST /api/escape/check` | Trimmed/case-insensitive answers `200`; bad IDs/empty/oversized/malformed JSON `400`; 21st burst request `429 Retry-After: 60` |
| Desktop E2E (`1280×800`) | Hub + `SFX` persistence + `KeyW`/`E` walkable flow + Puzzles 1–3 + Victory + Audit Log | `bodyW: 1265px`, `0` console/hydration errors, 15 sanitized audit events |
| iPad E2E (`768×1024`) | Hub + 2 wrong tries (`Reveal Hint`) + Base64/Caesar/SHA-256 labs + Victory | `bodyW: 753px`, zero horizontal overflow |
| Mobile E2E (`390×844`) | Hub + Touch D-pad + `RADAR` + stacked Victory (`NEW RECORD` single-line) + Replay | `bodyW: 375px`, zero overlap, clean reset to `0/3` |

---

## 8. Portable File Map & Main Project Leader Integration Guide

### Key Files
- `src/app/page.tsx` — ChronoMuseum 2006–2046 M3 Hub & navigation CTA
- `src/app/cyber-escape-challenge/page.tsx` — Challenge page route wrapper
- `src/app/api/escape/check/route.ts` — Server SHA-256 verifier + per-IP `429` rate limiter
- `src/components/layout/MuseumHeader.tsx`, `MuseumFooter.tsx` — Shared M3 header & footer
- `src/components/m3/M3Button.tsx`, `M3Card.tsx` — Reusable Material Design 3 primitives
- `src/features/cyber-escape/config/escapeConfig.ts` — Mission text, hints, candidates, `formatVictoryFlag`
- `src/features/cyber-escape/hooks/useEscapeGame.ts` — State machine, timer, hints, `localStorage`, `429` cooldown
- `src/features/cyber-escape/utils/escapeAudio.ts` — Procedural Web Audio synthesizer & mute storage
- `src/features/cyber-escape/components/CyberEscapeRoomStage.tsx` — Main split-screen orchestrator
- `src/features/cyber-escape/components/three/` — `MuseumCipherRoom3D.tsx`, `roomSceneBuilder.ts`, `characterRig.ts`, `RoomMinimap.tsx`
- `src/features/cyber-escape/components/tools/` — `Base64Scratchpad.tsx`, `CaesarShiftWheel.tsx`, `Sha256HashLab.tsx`
- `src/features/cyber-escape/components/hud/` — `PuzzleTerminalHUD.tsx`, `VictoryOverlay.tsx`, `VaultAuditLog.tsx`

### How the Main Project Leader Integrates This Room
1. Clone `https://github.com/anas14753/Cryptography-cyber.git` (`main`).
2. Copy `src/features/cyber-escape/`, `src/app/api/escape/check/route.ts`, and `src/components/m3/` into the main Next.js project (plus ensure `three` and `@types/three` are installed).
3. Mount `<CyberEscapeRoomStage />` on the main project's `"Cyber Escape Challenge"` route or room modal, passing the main Museum character via `createCharacter`:

```tsx
<CyberEscapeRoomStage
  appName="ChronoMuseum 2006-2046"
  backHref="/"
  createCharacter={() => createMainMuseumCharacter()}
  onExitRoom={() => router.push("/")}
/>
```

---

## 9. Recent Git Milestones (`main`)

- `07995a8` — Add Step P4 speedrun/lessons and Step P5 Vault IDS audit log
- `e2bb925` — Add SHA-256 Lab, VictoryOverlay, rate limiting, Web Audio, and 3D radar
- `f7b803c` — Add interactive `CaesarShiftWheel` for Puzzle 2 (`2026`)
- `67f9065` — Add walkable 3D character, expanded `30×28` gallery, and proximity chooser
- `4cf6f3a` — Add holographic `PuzzleTerminalHUD` and Puzzle 1 `Base64Scratchpad` (`2006`)
- `03f8ee1` — Add server-side SHA-256 verification API (`POST /api/escape/check`)
