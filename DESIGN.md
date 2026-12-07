---
name: CrazyLearners — Crisp Slate & Electric Cobalt
description: Clean daylight slate clarity paired with deep midnight dark mode and focused academic tools for Indian JEE, NEET, and Class 9–12 students.
colors:
  paper-bg: "#F8FAFC"
  paper-elevated: "#FFFFFF"
  paper-inset: "#F1F5F9"
  ink-primary: "#0F172A"
  ink-secondary: "#334155"
  ink-muted: "#475569"
  border-subtle: "#E2E8F0"
  border-strong: "#CBD5E1"
  dark-bg: "#0B1120"
  dark-elevated: "#111827"
  dark-inset: "#1E293B"
  dark-ink: "#F8FAFC"
  dark-ink-secondary: "#E2E8F0"
  dark-ink-muted: "#94A3B8"
  brand-cobalt: "#2563EB"
  brand-cobalt-deep: "#1D4ED8"
  brand-cobalt-dark: "#3B82F6"
  accent-indigo: "#4F46E5"
  accent-indigo-dark: "#818CF8"
  accent-emerald: "#059669"
  accent-emerald-dark: "#34D399"
  accent-amber: "#D97706"
typography:
  display:
    fontFamily: "Instrument Serif, Lora, Georgia, serif"
    fontSize: "3.75rem"
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: "-0.02em"
  heading:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
  prose:
    fontFamily: "Lora, Georgia, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: "0em"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
rounded:
  sm: "6px"
  md: "10px"
  lg: "14px"
  xl: "18px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  2xl: "64px"
components:
  button-primary:
    backgroundColor: "{colors.brand-cobalt}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.brand-cobalt-deep}"
  card-sheet:
    backgroundColor: "{colors.paper-elevated}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.lg}"
    padding: "20px"
---

## Overview

CrazyLearners adopts a **Crisp Slate & Electric Cobalt** aesthetic: clean daylight slate (`#F8FAFC`) by day and deep midnight slate (`#0B1120`) by night, anchored by electric cobalt (`#2563EB`) for primary actions, indigo (`#4F46E5`) for analytical/JEE signals, and emerald (`#059669`) for verified/NEET signals. Rather than heavy drop shadows or cluttered gradients, surfaces read like crisp digital study sheets, index ledgers, and precision exam instruments.

## Colors

- **Light Grounds:** `#F8FAFC` page ground, `#FFFFFF` primary sheet, `#F1F5F9` recessed workspace/table header.
- **Dark Grounds:** `#0B1120` midnight slate ground, `#111827` elevated sheet, `#1E293B` recessed input/control surface.
- **Semantic Accents:** Electric Cobalt (`#2563EB` light / `#3B82F6` dark) owns primary actions and active navigation; Indigo (`#4F46E5` light / `#818CF8` dark) owns JEE/analytical series; Emerald (`#059669` light / `#34D399` dark) owns NEET/verified states.
- **Contrast Discipline:** Body text maintains `>= 4.5:1` contrast; muted labels use crisp neutral slate tones (`#475569` on light, `#94A3B8` on dark) for high-legibility academic reading.

## Typography

- **Display Voice (`Instrument Serif`):** Used for hero headlines, editorial section leads, and article titles with `text-wrap: balance`.
- **UI & Control Voice (`Plus Jakarta Sans`):** Clean, legible sans-serif for navigation, filters, cards, and dashboard workspaces.
- **Long-form Reading Voice (`Lora`):** Used inside blog articles (`/blog/[slug]`) at `65ch–72ch` measure with `1.75` line height.
- **Tabular Data Voice (`JetBrains Mono`):** Strictly reserved for CBT timers, exam countdowns, PYQ years, question numbers, and scores (`font-variant-numeric: tabular-nums`).

## Layout

- Centered `max-w-[1320px]` container with generous horizontal gutters (`px-4 sm:px-6 lg:px-8`).
- Persuade surfaces pair asymmetric 7/5 or 8/4 splits with full-width dark editorial contrast bands and structured resource indexes.
- Operate surfaces use clean sticky workspace shells, persistent filter toolbars, and spacious two-column workbenches (e.g., CBT canvas + NTA question palette).
- Read surfaces constrain prose to `max-w-[68ch]` alongside a sticky outline rail on desktop.

## Elevation & Depth

- Primary elevation comes from `1px solid` hairline borders (`#E2E8F0` light / `#1E293B` dark) and crisp background tonal steps rather than heavy drop shadows or frosted glass blur.
- Subtle directional shadows (`0 1px 2px rgba(15,23,42,0.04), 0 4px 12px rgba(15,23,42,0.04)`) are reserved for interactive lift, floating command palettes, and mobile docks.

## Shapes

- Consistent `6px` (`rounded-md`) for inputs, badges, and palette chips; `10px` (`rounded-lg`) for buttons and controls; `14px`–`18px` (`rounded-xl` / `rounded-2xl`) for editorial sheets and featured modules.

## Components

- **App Header:** Sticky 64px top bar with `CrazyLearners` mark, primary 6-link navigation, `Ctrl+K` global search command, theme toggle, and quick access to `/dashboard`.
- **Countdown Ticker:** Compact tabular-nums exam readiness strip for JEE Main, NEET UG, and JEE Advanced (2027 cycle).
- **CBT Simulator:** Authentic NTA-pattern exam interface with subject tabs, 4-state question palette, timer, `+4/-1` scoring, and post-test decision-fatigue analytics.

## Do's and Don'ts

- **Do:** Use crisp Lucide SVG icons, tabular numerals for all timers/metrics, semantic CSS variables across light and dark modes, and real interactive tools on the landing page.
- **Don't:** Use gradient text, eyebrow/kicker labels above headings, colored thick left/right border stripes, emoji placeholders for UI icons, or hardcoded `bg-white` / `text-slate-*` classes that break dark mode.
