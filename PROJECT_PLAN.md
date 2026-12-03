# Cyber Escape Challenge — 3D Cryptography Museum Room (2006–2046)

> **Master Planning & Architecture Document** (`PROJECT_PLAN.md`)
> Repo: `https://github.com/anas14753/Cryptography-cyber.git` | Branch: `main`

---

## 1. Project Vision & Main App Integration

- **Main Application Context:** An interactive **Museum of Human Evolution (2006–2046)** (`[APP_NAME]` to be filled when main project arrives).
- **This Project's Role:** One dedicated **3D Room inside the Museum** — **"Cyber Escape Challenge: The Cryptography Vault (2006–2046)"**.
- **Mission Narrative:**
  An unknown attacker has sealed the Museum's **2046 Digital Humanity Archive** inside the Cryptography Vault Room. As the museum's security analyst, you explore the 3D room and solve **3 Cryptography challenges** spanning three eras (**2006 → 2026 → 2046**) to unlock each exhibit pedestal, open the 2046 Vault Core, and recover `FLAG{[APP_NAME]_secured}`.
- **Official Challenge Alignment (AMAN Technologies / SupNum):**
  - Section named **"Cyber Escape Challenge"** integrated inside the main app (linked from navigation & home/museum map).
  - Exactly **3 working puzzles** with clear beginner-friendly UX, hints after 2 wrong attempts, and readable feedback.
  - **Zero plain-text answers in front-end code** — all answers verified server-side via SHA-256 (`POST /api/escape/check`).
  - **Portable by design:** Built inside an isolated `src/features/cyber-escape/` module with configurable theme/story/navigation hooks so linking into the Main Museum Project in the final phase is seamless.

---

## 2. Tech Stack & Why Pure Three.js

| Layer | Technology | Why |
| :--- | :--- | :--- |
| Framework | **Next.js (App Router) + TypeScript** | Built-in `/api/escape/check` Route Handler, clean SSR/CSR boundary, Vercel-ready, easy to plug into React/Next main apps. |
| Styling | **Tailwind CSS + CSS Theme Variables** | Fast responsive design + easy color/token adaptation when matching the Main Museum theme later. |
| 3D Engine | **Pure `three` + `@types/three`** (`ssr: false`) | Avoids React 19 peer-dependency conflicts (`@react-three/fiber`), zero external `.glb`/texture downloads, strict GPU disposal, small bundle. |
| Security | **Node.js `crypto` (SHA-256)** | Server-side verification on `answer.trim().toLowerCase()`. Zero answers or hashes in client bundles. |

---

## 3. 3D Room Architecture (`MuseumCipherRoom3D`)

A real, procedural **3D Museum Room** designed for visual polish, smooth frame rates, and crisp usability:

- **3D Environment:**
  - Dark obsidian gallery floor with subtle glowing grid lines, architectural walls, illuminated **2006–2046** museum trim, and ambient floating cipher dust particles.
  - **3 Interactive Exhibit Pedestals / Terminals** arranged in the room:
    1. **Station 01 (Era 2006 — Encoding Node):** Cyan holographic prism above a glowing console.
    2. **Station 02 (Era 2026 — Classical Cipher Node):** Violet rotating cipher rings above a console.
    3. **Station 03 (Era 2046 — Cryptographic Integrity Core):** Emerald/Gold encrypted octahedron cube above a console.
  - **Central 2046 Vault Portal:** Sealed by 3 security energy rings/beams. Each solved puzzle powers up its pedestal, turns its beam emerald, locks its vault ring, and unlocks the portal at `3/3`.
- **Pro Camera & Interaction Flow:**
  - **Room Overview Mode:** Drag/pointer parallax to explore the 3D museum room; hover & click any pedestal (Three.js Raycaster) or use quick station buttons.
  - **Smooth Camera Focus Mode:** Selecting a station smoothly lerps the 3D camera toward that pedestal while opening a **crisp glassmorphic Cryptanalyst Terminal HUD** (so puzzle text, interactive cipher tools, inputs, and buttons stay 100% sharp on desktop and mobile).
  - **Wrong/Right Visual Feedback in 3D:** Wrong answer triggers a brief red pulse on the active station; correct answer triggers an emerald lock animation + camera pan to the next station or 2046 Vault!
  - **Safety & Accessibility:** WebGL detection + clean 2D fallback card, `prefers-reduced-motion` support, responsive resize handling, and full `.dispose()` cleanup on unmount.

---

## 4. The 3 Cryptography Puzzles (2006 → 2026 → 2046)

| # | Era | Category | Challenge & Interactive Tool | Hint (after 2 fails) |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **2006** | Encoding (Easy) | Intercepted Base64 museum key (`dGhlIHBhc3N3b3JkIGlzIE9QRU5TRVNBTUU=` → `OPENSESAME`) + built-in **Base64 Decoder Scratchpad**. | *"This intercepted payload ends with `=` padding like Base64. Try decoding it."* |
| **2** | **2026** | Classical Cipher (Easy-Med) | Caesar-shifted recovery transmission + built-in **Interactive Caesar Shift Wheel / Slider (0–25)** to rotate letters live and extract the access code. | *"Use the interactive Caesar shift slider to rotate the alphabet until readable words appear."* |
| **3** | **2046** | Hash Audit (Medium) | Simulated harmless archive breach log with 1 leaked unsalted SHA-256 digest and 5 candidate passphrases + built-in **Live SHA-256 Hash Lab**. | *"Hash each candidate passphrase in the SHA-256 Hash Lab to find the matching digest."* |

- **Victory Screen:** Unlocks the 2046 Vault Portal in 3D, displays `FLAG{[APP_NAME]_secured}`, completion timer, 2006–2046 archive restoration debrief, replay button, and an optional `Exit to Museum` hook (`backHref` / `onExitRoom`).

---

## 5. Planned Folder Structure (Portable Module)

```text
src/
├── app/
│   ├── page.tsx                          # Host preview / Museum Entry Card -> /cyber-escape-challenge
│   ├── cyber-escape-challenge/
│   │   └── page.tsx                      # Main "Cyber Escape Challenge" 3D Room route
│   └── api/
│       └── escape/
│           └── check/route.ts            # POST SHA-256 server verification (ONLY place with hashes)
└── features/
    └── cyber-escape/
        ├── config/
        │   └── escapeConfig.ts           # Story, eras (2006-2046), puzzle prompts/hints (ZERO answers)
        ├── hooks/
        │   └── useEscapeGame.ts          # State machine, timer, attempts, hint unlock, localStorage
        └── components/
            ├── CyberEscapeRoom.tsx       # Top-level room orchestrator (accepts appName, backHref, etc.)
            ├── three/
            │   └── MuseumCipherRoom3D.tsx # Pure Three.js 3D Museum Room, raycasting & camera tweening
            ├── tools/
            │   ├── Base64Scratchpad.tsx  # Beginner-friendly Base64 helper (Puzzle 1)
            │   ├── CaesarShiftWheel.tsx  # Interactive 0-25 Caesar shift tool (Puzzle 2)
            │   └── Sha256HashLab.tsx     # Live Web Crypto SHA-256 calculator (Puzzle 3)
            └── hud/
                ├── RoomTopBar.tsx        # Progress (1/3..3/3), timer, Room/Focus toggle, Exit hook
                ├── PuzzleTerminalHUD.tsx # Glassmorphic console with input, submit, feedback, hints
                └── VictoryOverlay.tsx    # 2046 Vault unlocked screen + FLAG + replay
```

---

## 6. Antigravity + OpenCode Rules & Limits

- **Antigravity (First Leader):** Designs each step, crafts compact file-scoped prompts for OpenCode, inspects every diff (`opencode_review_changes` + `read_file`), runs `npm run build` and API/security checks, and updates this plan.
- **OpenCode (`opencode/deepseek-v4.1-flash-free`):** Code Executor scoped to `C:\Users\LENOVO\Desktop\nuit-cybeer`.
  - Context limit: `200,000` tokens (`~100k` compaction/new-session threshold).
  - Output limit: `32,000` tokens/turn — **1 small atomic step per prompt**.
  - Observation timeout: `600s` default (`opencode_run` / `opencode_fire`).
  - Track `in / out / reasoning / cost` tokens after every OpenCode step.

---

## 7. Step-by-Step Build Roadmap (Commit After Every Working Step)

- [x] **Step 1 — GitHub & Local Repo Isolation:** `anas14753/Cryptography-cyber` linked on `main` (`40ae128`).
- [x] **Step 2 — Next.js + Three.js Scaffold:** Next.js 16.5.0 (App Router, TS, Tailwind 4.3.3), `three@^0.187.0` & `@types/three@^0.187.0`, verified `npm run lint`, `npm run build`, and local `npm run dev` (`HTTP 200`).
- [x] **Step 3 — Design System & Museum Room Layout:** Dark gallery theme tokens (`globals.css`), `MuseumHeader`/`MuseumFooter`, Museum Hub preview (`/`), `/cyber-escape-challenge` visual shell, `.env.example`, lint & build verified.
- [x] **Step 4 — Centralized Config & Game State Hook:** `src/features/cyber-escape/config/escapeConfig.ts` (2006–2046 museum story, 3 puzzle specs, zero plain-text answers) + `src/features/cyber-escape/hooks/useEscapeGame.ts` (state machine, timer, `localStorage`, 2-fail hint unlock).
- [x] **Step 5 — Server-Side SHA-256 Verification API:** `src/app/api/escape/check/route.ts` (`POST /api/escape/check`, precomputed digests, `trim().toLowerCase()`, `timingSafeEqual`, input validation).
- [x] **Step 6 — Three.js 3D Museum Room (`MuseumCipherRoom3D`):** `roomSceneBuilder.ts`, `MuseumCipherRoom3D.tsx`, and `CyberEscapeRoomStage.tsx` (`ssr: false`) mounted on `/cyber-escape-challenge` with 3 clickable Era Pedestals (2006/2026/2046), 2046 Vault Portal, raycasting + camera fly-to, WebGL fallback, and GPU `.dispose()`.
- [x] **Step 7 — Terminal HUD & Puzzle 1 (2006 Base64):** `Base64Scratchpad.tsx`, `PuzzleTerminalHUD.tsx`, and docked console integration in `CyberEscapeRoomStage.tsx` wired to `POST /api/escape/check` & 3D Room.
- [ ] **Step 8 — Puzzle 2 (2026 Caesar Cipher):** Exact verified Caesar cipher + interactive `CaesarShiftWheel` wired to API & 3D room.
- [ ] **Step 9 — Puzzle 3 (2046 SHA-256 Hash Audit):** Simulated weak-hash breach log + interactive `Sha256HashLab` wired to API & 3D room.
- [ ] **Step 10 — Victory Screen & Polish:** `VictoryOverlay` (`FLAG{[APP_NAME]_secured}`), 2046 vault unlock celebration, soundless/smooth animations, replay, and Museum entry card on `/`.
- [ ] **Step 11 — Security, Edge-Case & Responsive Audit:** Verify zero plain-text answers in production `.next` client chunks, mobile/tablet/desktop layout, keyboard & screen-reader labels.
- [ ] **Step 12 — Link Into Main Museum Project (2006–2046) & Final Handoff:** Integrate `"Cyber Escape Challenge"` into Main Project nav & museum map, align colors/story/flag, verify Vercel production deploy, finalize `README.md` + 2-min demo script for **Adem Hmila**.
