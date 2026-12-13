# AGENTS.md — Pixel-Anime Interactive Portfolio ("Starlight Citadel")

## 1. Project Identity & Anti-Slop Mandate
Build a bespoke, interactive 16-bit/32-bit pixel-anime JRPG portfolio for Manthan ("Starlight Citadel") showcasing **Machine Learning**, **Full-Stack Web Development**, **Backend & System Design**, **500+ LeetCode DSA**, plus personal threads (**reading books** and **gym training consistency**).

- **Aesthetic North Star:** High-craft modern Japanese pixel-anime RPG interfaces (Sea of Stars, Chrono Trigger twilight palettes) combined with crisp, responsive developer-grade engineering.
- **Fresh World Layout:** Structure the entire experience as a **Stage-Based JRPG World** (`STAGE 00` through `STAGE 05`) governed by a persistent top **Party & Stage HUD**. Never default to a SaaS landing page, identical rounded card grids, or passive monochrome bento blocks.
- **Hard Anti-Patterns (Strictly Forbidden):**
  - No generic Tailwind SaaS defaults (`rounded-2xl` uniform gray cards, soft blurry glassmorphism, muted monochrome boredom, neon purple slop).
  - No pure `#000000` black backgrounds or harsh oversaturated cyberpunk neon (`#FF00FF` / `#00FFFF`).
  - No static percentage skill bars (`Python 90%`).
  - No blurry upscaled pixel art (`image-rendering: pixelated` and `ctx.imageSmoothingEnabled = false` are mandatory everywhere).
  - No DOM-node physics loops or `setInterval` game loops.

---

## 2. Color System & Verified Contrast Hierarchy
Implement CSS custom properties with **Starlight Citadel (Twilight Dark)** as the default theme and **Sunlit Shrine (Daylight Light)** as a smooth pixel-iris toggle in the top HUD. All 48 foreground-to-surface pairs below pass WCAG 2.1 AA (`>=4.5:1`) across every elevation tier—never invent off-palette hex colors.

| Token | Starlight Citadel (Default Dark) | Sunlit Shrine (Light Toggle) | Semantic RPG Role |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#161626` | `#F5EFE2` | Twilight sky / sunlit parchment backdrop |
| `--surface-panel` | `#202036` | `#FFFBF2` | 9-slice RPG dialogue & HUD window interior |
| `--surface-raised` | `#2B2A46` | `#EAE1CE` | Active quest cards, hover tabs, elevated slots |
| `--border-ink` | `#0D0D18` | `#262036` | Crisp 2px pixel outline |
| `--border-bevel` | `#4A496E` | `#C8BBA2` | Inner pixel highlight bevel |
| `--text-primary` | `#F4ECD8` | `#231F33` | Primary parchment / deep-ink copy (AAA) |
| `--text-muted` | `#B2AECC` | `#544D6B` | Secondary captions & timestamps |
| `--accent-sakura` | `#F07C93` | `#A6304E` | Hero scarf, combat crits, action highlights |
| `--accent-sky` | `#6DC2E8` | `#165D8C` | Full-Stack Web class, MP bar, interactive links |
| `--accent-arcane` | `#B597F6` | `#5E3DA8` | Machine Learning class, boss spells, skill nodes |
| `--accent-matcha` | `#6FD19D` | `#186642` | Backend & Systems class, HP bar, dojo stamina |
| `--accent-gold` | `#F4C167` | `#854F0B` | 500+ LeetCode, S-Rank quests, XP & loot |
| `--danger-crimson` | `#F26E7A` | `#AD2834` | Boss telegraphs, damage numbers, warnings |

---

## 3. Typography & Pixel UI Chrome
Load fonts with `font-display: swap`:
- **`--font-display`:** `Pixelify Sans` (weights 500–700) — Stage headers, Boss titles, Quest ranks.
- **`--font-rpg`:** `DotGothic16` — Dialogue boxes, HUD commands, Japanese stage tags (`第壱章`), HP/XP/damage numbers with `font-variant-numeric: tabular-nums`.
- **`--font-body`:** `Plus Jakarta Sans` + `JetBrains Mono` — Long-form case-study prose inside Architecture Scrolls and Big-O complexity specs.

### Pixel Frame System
Build reusable `<PixelPanel />` and `<PixelButton />` primitives using **CSS 9-slice `border-image`** (when `public/sprites/ui-pack.png` is present) or stepped 2px pixel `box-shadow` beveled borders with sharp corners (`border-radius: 0`). Hover lightens fills ~14%; `:active` darkens fills ~14%, flips highlight/shadow bevels, and shifts `2px` downward into the hard pixel drop shadow.

---

## 4. Expressive Motion, Custom Cursor, Transitions & Audio
**Starlight Citadel embraces bold, choreographed pixel-anime motion** while strictly maintaining GPU-only animation properties (`transform`, `opacity`, `clip-path`) and accessibility.

- **Installed Motion Skills Contract:**
  - Use **GSAP** (`gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-react`, `gsap-performance`) for multi-layer parallax skies, ScrollTrigger stage entrances, timeline choreography, and `quickTo` cursor tracking. Clean up via `useGSAP()` / `gsap.context()`.
  - Use **Motion** (`import { motion, AnimatePresence } from "motion/react"`) for shared-element `layoutId` HUD indicators, spring-snappy drawers, and state-driven UI transitions.
  - Use **`review-animations`** and **`web-design-guidelines`** as performance, interruptibility, and accessibility gates—do NOT let subtle-only UI heuristics strip out the requested cursor VFX, pixel wipes, or battle animations.
- **Custom Animated Pixel Cursor (`src/components/PixelCursor.tsx`):**
  - Strictly gated to `@media (hover: hover) and (pointer: fine)` (never stuck on touch devices; touch screens trigger tap spark bursts instead).
  - Context-aware animated pixel sprites driven by `data-cursor="default|pointer|combat|inspect"`.
  - Transparent Canvas click-VFX overlay firing a crisp 5-frame diagonal pixel slash arc + 8–14 pooled square pixel sparks on click.
- **Retro Screen Transitions (`src/components/PixelTransition.tsx`):**
  - Stepped Bayer-dither / diagonal pixel block curtain (`350–450 ms`) when opening Architecture Scrolls, switching major views, or jumping stages from the HUD.
  - Native View Transitions API (`document.startViewTransition`) circular iris wipe for `NIGHT / SHRINE` theme switches, with graceful instant fallback.
- **Web Audio 8-Bit/16-Bit SFX (`src/audio/retroSfx.ts`):**
  - Procedural zero-asset Web Audio synth (square/triangle/filtered-noise envelopes routed through `DynamicsCompressorNode`) for sword slashes, crit hits, menu blips, typewriter ticks, and save-crystal chimes.
  - Resume `AudioContext` strictly after explicit user interaction; expose prominent `SFX ON/OFF` toggle in the top HUD.
- **Reduced Motion (`prefers-reduced-motion: reduce`):**
  - Disable camera shake, hit-flashes, parallax drift, cursor spark bursts, and pixel wipes while preserving crisp instant state updates and full gameplay readability.

---

## 5. Hero Mini-Game Specification (`Stage 00: Hero vs. The Heisenbug Leviathan`)
Build a decoupled Canvas 2D engine in `src/game/` mounted inside `src/components/HeroBossArena.tsx`:

- **Canvas Contract:** Fixed virtual resolution `640×360`, crisp CSS scaling with `image-rendering: pixelated`. Re-apply `ctx.imageSmoothingEnabled = false` after every resize. Keep float physics in state; draw at `Math.round(x/y)` whole pixels.
- **Fixed-Timestep Loop:** `requestAnimationFrame` with `1/60 s` (`16.67 ms`) fixed accumulator, clamped lag spikes (`<= 100 ms`), targeting `< 16.67 ms` total frame time. Pause cleanly when scrolled completely off-screen (`IntersectionObserver`) or tab hidden.
- **Playable Pixel-Anime Hero:**
  - Actions: Move (`A`/`D` or Left/Right), Jump (`W`/`Space`), 3-Hit Sword Slash Combo (`J` or Canvas Click), i-frame Dash (`K` or `Shift`), Special `Refactor Burst` when combo meter reaches 5 hits (`L` or `E`), plus responsive mobile Touch D-Pad + Action buttons.
  - Asymmetric combat timing: readable wind-up (`>=120 ms`), snappy single hit frame (`40–60 ms`), hit-stop freeze (`50–70 ms`), bright hit-flash (`lighter` blend or offscreen white silhouette), trauma-decayed screen shake inside an `overflow: hidden` stage wrapper, and pooled floating damage numbers.
- **Boss — "THE HEISENBUG LEVIATHAN" (3 Escalating CS Concept Phases):**
  - **Phase 1 (`100–66%` — Concurrency):** *Deadlock Chains* (closing mutex rings) and *Race Condition Mirage* (flickering clone thread).
  - **Phase 2 (`65–33%` — Memory & Runtime):** *Stack Overflow Cascade* (telegraphed vertical recursion pillars) and *Memory Leak Miasma* (slashable floor puddles).
  - **Phase 3 (`32–0%` — ML & Complexity):** *Vanishing Gradient Fog* (slowing pulse) and *`O(2^n)` Exponential Nova* (telegraphed radial orb ring).
  - Balance encounter to be thrilling yet winnable in 25–40 seconds. Include `[ PLAY ]`, `[ AUTO-DEMO ]`, `[ REMATCH ]`, and `[ SKIP TO QUESTS ↓ ]` controls directly beneath the stage.
  - Defeating the boss updates global state (`bossDefeated: true`), stamps `BOSS CLEARED // +500 XP` in the top HUD, and drops celebratory pixel loot.
- **Dual-Mode Sprite Renderer (Critical):**
  - Automatically check `public/sprites/` (`hero-sheet.png`, `boss-leviathan.png`, `hero-portraits.png`, `citadel-bg.png`, `ui-pack.png`, `props-pack.png`).
  - Whenever an external PNG sprite sheet is present, slice and render it cleanly using its `.json` atlas (bottom-center foot pivot).
  - Whenever any PNG is absent, render a **hand-crafted procedural 16-bit palette-indexed pixel sprite** (detailed pixel-anime hero with animated flowing sakura scarf, katana slash smears, and multi-layered floating Leviathan boss) so the game looks genuinely hand-crafted and playable immediately.

---

## 6. Portfolio Stage Components & Data Separation
Centralize all personal data (skills, skill-tree nodes, projects, architecture flows, 500+ LeetCode stats, books, 12-week dojo consistency grid, contact links) inside `src/data/citadelData.ts`.

1. **Top Party & Stage HUD:** Sticky pixel HUD with stage jump links, Boss Defeated XP badge, `SFX` toggle, and `NIGHT / SHRINE` theme switch.
2. **Stage 00 — Boss Arena Hero:** Playable Hero vs. Heisenbug Leviathan + concise pixel-anime hero intro banner and quick-action bar.
3. **Stage 01 — Character Status & Pixel Skill Tree:** Animated pixel character portrait (changes expression per selected Class tab: `ML Arcanist`, `Backend Architect`, `Web Artificer`, `Algo Tactician`), focus stat indicators (never fake percentages), and an interactive connected **Pixel Skill Tree** where clicking nodes explains real engineering trade-offs.
4. **Stage 02 — Guild Quest Board (`Projects`):** Filterable bounty board (`All`, `ML`, `Backend`, `Web`) with `S-RANK` / `A-RANK` seals. Clicking opens an animated **Architecture Scroll** modal featuring a live animated pixel system-flow diagram, engineering decisions, metrics, and GitHub/Demo links.
5. **Stage 03 — Algorithm Dungeon Bestiary (`500+ LeetCode`):** Animated count-up for **500+ Problems Solved**, Easy/Medium/Hard crystal counters, clickable DSA pattern weakness badges, and a compact **Playable Pixel Dungeon Path-Trial** where users draw stone walls and race **BFS**, **Dijkstra**, and **A\*** pixel explorers across a `14×9` grid with live visited count, path cost, and Big-O complexity.
6. **Stage 04 — Grimoire Library & Training Dojo:**
   - **Grimoire Library:** 6–7 colorful pixel book spines on a pixel wooden shelf; hovering lifts a spine, clicking opens an RPG typewriter dialogue box with portrait reaction and takeaway note.
   - **Training Dojo:** Subtle gym nod—a 12-week pixel campfire/stamina consistency heatmap (`PROGRESSIVE OVERLOAD LOG`) with a pixel iron-plate & lantern icon connecting daily physical discipline to engineering iteration.
7. **Stage 05 — Save-Point Crystal & Innkeeper Footer:** Animated hovering pixel Save Crystal opening a branching RPG dialogue contact menu (GitHub, LinkedIn, LeetCode, one-click Copy Email with pixel toast & audio chime) plus a crisp pixel colophon.

---

## 7. Skill & Plugin Utilization Rules
Invoke installed skills intentionally across the build lifecycle:
- **Planning & Anti-Slop:** `$frontend-design` + `$impeccable` (verify layout rhythm, reject SaaS templates, run final `$impeccable critique` and `$impeccable audit`).
- **Motion & Transitions:** `$gsap-core`, `$gsap-timeline`, `$gsap-scrolltrigger`, `$gsap-react`, `$gsap-performance`, `$vercel-react-view-transitions`, and `$review-animations` (GPU hygiene, interruptibility, reduced-motion checks).
- **Game & Pixel Craft:** `$pixel-anims`, `$game-detail-bar`, and `$game-asset-pipeline` (fixed-timestep loop, action combat hit-feel, sprite/9-slice sheet conventions, mobile Canvas perf).
- **Accessibility & Edge-Case Hardening:** `$web-design-guidelines` and `$break-ui` (stress-test long strings, mobile `375px` touch controls, focus-visible states, contrast).
- **Figma & Canva Plugins (if connected):** Use Figma to verify grid/token rhythm and Canva to craft an on-palette Starlight Citadel Open Graph preview card (`og-starlight-citadel.png`) wired into `index.html`.

---

## 8. Git & Verification Discipline
- Initialize Git immediately (`git init -b main`) with a clean `.gitignore` (`node_modules/`, `dist/`, `.env*`, `raw-assets/`).
- Commit atomically after each phase using Conventional Commits (`chore:`, `feat:`, `style:`, `fix:`).
- Verification gate before every commit: `npx tsc --noEmit` and `npm run build` must succeed with zero errors; verify responsive rendering at `375px`, `768px`, and `1440px` in both **Starlight Citadel (Dark)** and **Sunlit Shrine (Light)** modes.
