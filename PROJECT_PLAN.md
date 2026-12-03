# Cyber Escape Challenge — Walkable 3D Cryptography Museum Room (2006–2046)

> **Master Planning & Architecture Document** (`PROJECT_PLAN.md`)
> Repo: `https://github.com/anas14753/Cryptography-cyber.git` | Branch: `main`

---

## 1. Project Vision & Main App Integration

- **Main Application Context:** An interactive **Museum of Human Evolution (2006–2046)** (`[APP_NAME]` to be filled when the main project arrives) with a **main walkable 3D character**.
- **This Project's Role:** One dedicated **Walkable 3D Room inside that Museum** — **"Cyber Escape Challenge: The Cryptography Vault (2006–2046)"**.
- **Character Flow (Standalone Now → Main Character Later):**
  - **Now:** A temporary articulated **3D Cyber-Analyst Explorer** enters the room at the entry gate (`z = +5.2`), walks freely around the expanded gallery using `WASD` / `Arrow Keys` (PC) or on-screen D-pad / tap-to-walk (Mobile & iPad), approaches any of the 3 Era Kiosks (`2006`, `2026`, `2046`), and plays all 3 puzzles.
  - **Later (Main Project Integration):** `CyberEscapeRoomStage` & `MuseumCipherRoom3D` expose a clean **Pluggable Character Adapter (`createCharacter?: () => CharacterRigHandle`)**, `spawnPosition`, and `onExitRoom` hook so the **Main Project's main character** walks directly into this room and plays all 3 puzzles seamlessly.
- **Official Challenge Alignment (AMAN Technologies / SupNum):**
  - Section named **"Cyber Escape Challenge"** integrated inside the main app.
  - Exactly **3 working Cryptography puzzles** (`2006 Base64` → `2026 Caesar Shift` → `2046 SHA-256 Hash Audit`), beginner-friendly UX, hint unlock after 2 wrong attempts.
  - **Zero plain-text answers in front-end code** — all answers verified server-side via SHA-256 (`POST /api/escape/check`).
  - **Material Design 3 vs 3D Rule:** Google Material Design 3 (`M3Button`, `M3Card`, M3 tokens) is used for the outer site shell, navigation, and Hub; **NO M3 chrome** inside the 3D Room or Puzzle Terminal HUD.

---

## 2. Tech Stack

| Layer | Technology | Why |
| :--- | :--- | :--- |
| Framework | **Next.js 16.5 (App Router) + TypeScript** | Built-in `/api/escape/check` Route Handler, clean SSR/CSR boundary, Vercel-ready. |
| Site UI | **Tailwind CSS v4 + Google Material Design 3 Tokens** | Tonal dark M3 surfaces, pill buttons, responsive Mobile/iPad/PC grids. |
| 3D Engine | **Pure `three` (`^0.187.0`) + `@types/three`** (`ssr: false`) | React 19 compatible, procedural 3D architecture + character rig, zero `.glb` bloat, strict GPU `.dispose()`. |
| Security | **Node.js `crypto` (SHA-256 + `timingSafeEqual`)** | Server-side check on `answer.trim().toLowerCase()`. Zero answers/hashes in client code. |

---

## 3. Expanded Walkable 3D Room & Character Architecture

### Room Layout (Spacious `30 × 28` Gallery)
- **Walkable Bounds:** `x ∈ [-8.2, +8.2]`, `z ∈ [-6.5, +7.5]` with collision avoidance around pedestals and the vault plinth.
- **Entry Spawn Zone:** `(0, 0, +5.2)` facing the central **2046 Vault Portal** at `(0, 2.9, -6.8)`.
- **3 Spaced Interactive Era Stations (Kiosks):**
  1. **Station 01 (`2006` — Encoding Node):** `(-5.2, 0, -0.8)`
  2. **Station 02 (`2026` — Classical Cipher Node):** `(0, 0, -2.4)`
  3. **Station 03 (`2046` — Cryptographic Integrity Core):** `(+5.2, 0, -0.8)`
- **Architectural & 3D Details:**
  - Metallic slate floor with grid, 6 illuminated gallery columns (`x = ±9.0`), ceiling beams, pilastered back wall, and glowing floor conduit beams.
  - Crisp procedural `CanvasTexture` plaques (`01 // 2006`, `02 // 2026`, `03 // 2046`, `2046 VAULT`).
  - Individual Vault Ring lock-in: solving Puzzle `i` lights its pedestal/conduit emerald and locks Vault Ring `i` into alignment; solving all `3/3` opens the 2046 Core in emerald glow.

### Character Rig & Input Safety
- **Interface (`characterRig.ts`):** `CharacterRigHandle` (`group`, `updateAnimation(isMoving, speed, delta)`, `dispose`).
- **Default Explorer Avatar:** Articulated procedural 3D character with glowing cyan visor, swinging arms & legs when walking, smooth direction rotation, and ground indicator ring.
- **Controls:**
  - **PC:** `WASD` / `Arrow Keys` to walk, `E` / `Enter` near a station (`distance < 2.5`) to focus/open its terminal, or click any 3D kiosk directly. **Auto-pauses keyboard movement whenever typing in `<input>` or `<textarea>`.**
  - **Mobile / iPad:** Compact on-screen directional pad (`▲ ◀ ▼ ▶`) + proximity `"Inspect 2006 Node"` prompt button + direct 3D tap.
- **3 Camera Modes:** `Follow` (third-person behind character), `Overview` (wide room + drag-to-look), and `Focus Node` (angled close-up on active exhibit).

---

## 4. The 3 Cryptography Puzzles (2006 → 2026 → 2046)

| # | Era | Category | Challenge & Interactive Workbench | Hint (after 2 fails) |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **2006** | Base64 Encoding (Easy) | Intercepted Base64 packet + built-in `Base64Scratchpad`. | *"This intercepted payload ends with `=` padding like Base64. Try decoding it in the Base64 Scratchpad."* |
| **2** | **2026** | Caesar Shift (Easy-Med) | Intercepted Caesar cipher + built-in `CaesarShiftWheel` (`0–25` shift slider). | *"Use the interactive Caesar Shift Wheel to rotate the alphabet backward until readable English words appear."* |
| **3** | **2046** | SHA-256 Audit (Medium) | Simulated leaked unsalted SHA-256 digest + 5 candidates + built-in `Sha256HashLab` (`crypto.subtle`). | *"Hash each candidate passphrase in the SHA-256 Hash Lab to see which one matches the target digest."* |

---

## 5. Folder Structure (Portable Module)

```text
src/
├── app/
│   ├── page.tsx                          # M3 Museum Hub -> /cyber-escape-challenge
│   ├── cyber-escape-challenge/
│   │   └── page.tsx                      # "Cyber Escape Challenge" 3D Room route
│   └── api/escape/check/route.ts         # POST SHA-256 verification (server-only digests)
├── components/
│   ├── layout/                           # M3 MuseumHeader & MuseumFooter
│   └── m3/                               # M3Button & M3Card
└── features/cyber-escape/
    ├── config/escapeConfig.ts            # Story, eras (2006-2046), prompts, hints (ZERO answers)
    ├── hooks/useEscapeGame.ts            # State machine, timer, attempts, localStorage
    └── components/
        ├── CyberEscapeRoomStage.tsx      # Split-screen orchestrator (accepts createCharacter, backHref, etc.)
        ├── three/
        │   ├── characterRig.ts           # CharacterRigHandle interface + default 3D explorer avatar
        │   ├── roomSceneBuilder.ts       # Spacious 30x28 walkable 3D gallery, plaques, pedestals, vault
        │   └── MuseumCipherRoom3D.tsx    # Pure Three.js loop, WASD/touch movement, collisions, Follow/Overview/Focus camera
        ├── tools/
        │   ├── Base64Scratchpad.tsx      # Puzzle 1 Base64 tool
        │   ├── CaesarShiftWheel.tsx      # Puzzle 2 Caesar 0-25 tool
        │   └── Sha256HashLab.tsx         # Puzzle 3 Web Crypto SHA-256 tool
        └── hud/
            ├── PuzzleTerminalHUD.tsx     # Sharp non-M3 puzzle console
            └── VictoryOverlay.tsx        # 2046 Vault unlocked debrief + FLAG + replay
```

---

## 6. Step-by-Step Build Roadmap (One Step at a Time)

- [x] **Step 1 — GitHub & Local Repo Isolation:** `anas14753/Cryptography-cyber` on `main` (`40ae128`).
- [x] **Step 2 — Next.js + Three.js Scaffold:** Next.js 16.5.0 + `three@^0.187.0` (`f2ce30c`).
- [x] **Step 3 — Design System & M3 Layout:** M3 dark tokens, `M3Button`/`M3Card`, responsive Museum Hub & header (`2d90b64`, `fc71100`).
- [x] **Step 4 — Centralized Config & Game State Hook:** `escapeConfig.ts` + `useEscapeGame.ts` (`57383dd`).
- [x] **Step 5 — Server-Side SHA-256 API:** `POST /api/escape/check` (`03f8ee1`).
- [x] **Step 6 — Three.js 3D Museum Room:** Architectural 3D room, camera framing, hydration fix (`15883f3`, `29d9332`, `01b74ec`).
- [x] **Step 7 — Terminal HUD & Puzzle 1 (2006 Base64):** `Base64Scratchpad`, `PuzzleTerminalHUD`, split-screen Mobile/iPad/PC layout (`4cf6f3a`, `875c1a3`).
- [x] **Step 8 — Puzzle 2 (2026 Caesar Cipher):** `CaesarShiftWheel.tsx` (0–25 shift slider, `-1`/`+1`, live alphabet map) wired into `PuzzleTerminalHUD.tsx`.
- [ ] **Step 9 — Puzzle 3 (2046 SHA-256 Hash Audit):** `Sha256HashLab.tsx` + wire into `PuzzleTerminalHUD.tsx`.
- [x] **Step 10 — Spacious Walkable 3D Room + Pluggable Character + 3D Plaques:** Expanded `30×28` gallery, `characterRig.ts` (`createDefaultExplorerRig` + `createCharacter` adapter hook for Main Project), `WASD`/Arrows + Mobile D-pad + tap-floor walk, proximity prompt (`E`), `Follow`/`Overview`/`Focus` cameras, 3D era plaques, and individual Vault ring lock-in.
- [ ] **Step 11 — Victory Screen (`VictoryOverlay.tsx`):** `FLAG{[APP_NAME]_secured}`, completion time, 3-Era recap, Replay, and `onExitRoom` / `backHref` hook.
- [ ] **Step 12 — Final Security, Bundle Scan & Multi-Viewport E2E Audit:** Verify zero leaked answers in `.next`, test `Puzzle 1 → 2 → 3 → Victory` across Mobile (`390px`), iPad (`768px`), and PC (`1280px`).
- [ ] **Step 13 — Link Into Main Museum Project (2006–2046):** Plug Main Project's character into `createCharacter`, mount `"Cyber Escape Challenge"` inside Main App nav & museum map, align story/theme, verify Vercel deploy, README & 2-min demo script for **Adem Hmila**.
