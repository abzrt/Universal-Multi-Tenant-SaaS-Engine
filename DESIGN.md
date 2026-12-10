# TickyTECH — Design & Architecture System

## Concept Card
- **Idea:** One maritime operations bridge that links live BMKG/KSOP sea-state safety telemetry on the Nunukan-Tawau and Nunukan-Parepare ferry corridors directly to multi-operator ticketing, e-manifest validation, and mobile passport scanning.
- **Metaphor:** A modern coastal bridge telemetry display paired with clean editorial SaaS typography.
- **Signature:** Luminous ocean-navy gradient hero (`#04153f -> #0b6bea`) with geometric orbital wireframe rings, interactive live maritime route globe (paused off-screen and under reduced motion), and live KSOP weather-hold simulation.
- **Emotion:** Calm authority, precision, and instant orientation in under 3 seconds.
- **Motion verb:** Glide with restraint (cubic-bezier `0.16, 1, 0.3, 1`, 180-280ms; arrows nudge `+4px`, cards lift `-3px`, pills elevate cleanly; zero layout-property animations).
- **Screenshot:** Desktop split hero with live maritime globe + 4 operational telemetry stats below.

## Art Direction System
- **Stack:** Existing Express + vanilla HTML/CSS/JS stack (no framework rewrite; additive `markage-theme.css` layer + self-hosted `.woff2` fonts).
- **Palette:**
  - `ground`: `#ffffff` (primary canvas) / `#f4f6fa` (elevated rail)
  - `ink`: `#05070d` (headings & obsidian dark mode) / `#112031` (body)
  - `muted`: `#525866` (WCAG AA >= 6.2:1 on `#f4f6fa` and `#ffffff`)
  - `line`: `rgba(5, 7, 13, 0.08)` (light) / `rgba(225, 232, 243, 0.12)` (dark)
  - `accent`: `#0b6bea` (brand blue CTA & links), `#0858c6` (hover), `#8ccbff` (telemetry highlight)
  - `curtain`: `#04153f` (hero & header midnight navy)
- **Typography:** Self-hosted `Poppins` Latin-subset `.woff2` (`300`, `400`, `500`, `600` — 32 KB total, `font-display: swap`). Editorial Light `300` display headings (`-0.035em` tracking), `400` body, `500`/`600` buttons & pills.
- **Shape:** `22px` cards, `28px` hero banner, `999px` pills & primary CTAs, `12px` form inputs.
- **Idle Motion:** Subtle 30fps dotted maritime globe rotation in hero, paused via `IntersectionObserver` when scrolled off-screen and disabled under `prefers-reduced-motion: reduce`.
