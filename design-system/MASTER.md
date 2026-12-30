# Deep Energy — Design System Master File

> **LOGIC:** Global Source of Truth for Deep Energy (`C:\Repos\deep-energy-site`), generated with `ui-ux-pro-max` and calibrated to Deep Energy's Moonshot Space minimalist editorial engineering identity.
> When building or updating a specific page, check `design-system/pages/[page-name].md` first; if none exists, follow this Master file strictly.

---

**Project:** Deep Energy — Closed-Loop Geothermal Baseload Power  
**Category:** Clean Energy / Deep-Tech Engineering Landing Page  
**Aesthetic:** Moonshot Space Minimalist Editorial + Layered Dark/Light Glassmorphism  
**Generated via:** `ui-ux-pro-max` CLI (`--design-system` + `--domain ux "accessibility animation contrast"`)

---

## 1. Color Palette & Contrast Mastery (WCAG AA >= 4.5:1)

### Dark Mode (Default)

| Role | Token | Value | Contrast / Notes |
| --- | --- | --- | --- |
| Page Canvas | `--bg-page` | `#131314` | Primary obsidian editorial ground |
| Deep Backdrop | `--bg-black` | `#000000` | Full-bleed photographic & 3D canvas base |
| Surface Layer 1 | `--bg-surface` | `#1B1B1E` | Cards, panels, telemetry shells |
| Surface Layer 2 | `--bg-surface-elevated` | `#212126` | Elevated controls & active containers |
| Surface Hover | `--bg-surface-hover` | `#25252B` | Non-layout-shifting hover state |
| Glass Header | `--bg-header-scrolled` | `rgba(16, 17, 20, 0.78)` | Paired with `blur(16px) saturate(140%)` |
| Primary Text | `--text-primary` | `#F5F5F7` | > 16:1 on `#131314` |
| Muted Text | `--text-muted` | `#BBBBBF` | > 8.5:1 on `#131314` |
| Subtle Text | `--text-subtle` | `#94949B` | > 5.5:1 on `#131314` |
| Brand Accent | `--accent` | `#E86A33` | Geothermal ember orange (iconic identity) |
| Accent Soft | `--accent-soft` | `rgba(232, 106, 51, 0.14)` | Highlighted rows, featured tint |
| Hairline Border | `--hairline` | `rgba(255, 255, 255, 0.09)` | Crisp architectural separation |
| Strong Border | `--hairline-strong` | `rgba(255, 255, 255, 0.18)` | Hover & interactive border emphasis |

### Light Mode (`[data-theme="light"]`)

| Role | Token | Value | Contrast / Notes |
| --- | --- | --- | --- |
| Page Canvas | `--bg-page` | `#F6F6F4` | Warm architectural alabaster |
| Surface / Glass | `--bg-surface` | `rgba(255, 255, 255, 0.86)` | High-opacity frosted card surface + subtle shadow |
| Surface Hover | `--bg-surface-hover` | `#EFEFEB` | Crisp tactile hover |
| Glass Header | `--bg-header-scrolled` | `rgba(246, 246, 244, 0.86)` | Paired with `blur(16px) saturate(140%)` |
| Primary Text | `--text-primary` | `#0F172A` | Slate-900 (> 15:1 on `#F6F6F4`) |
| Muted Text | `--text-muted` | `#475569` | Slate-600 (> 6.8:1 on `#F6F6F4` / `#FFFFFF`) |
| Subtle Text | `--text-subtle` | `#475569` | Minimum `#475569` (>= 4.5:1 WCAG AA) |
| Brand Accent | `--accent` | `#C84B17` | Accessible deep ember (>= 4.7:1 on white & with white text) |
| Hairline Border | `--hairline` | `rgba(15, 23, 42, 0.14)` | Clearly visible in light mode |
| Strong Border | `--hairline-strong` | `rgba(15, 23, 42, 0.24)` | Interactive hover/focus borders |

---

## 2. Typography & Readability

- **LTR Font Stack:** `'Bai Jamjuree', 'Heebo', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
- **RTL Font Stack (`html[dir="rtl"]`):** `'Heebo', 'Bai Jamjuree', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
- **Numeric Precision:** `font-variant-numeric: tabular-nums` globally on `html`
- **Type Scale:**
  - Hero Display: `clamp(2.125rem, 4.2vw, 3.375rem)` (`line-height: 1.15`)
  - Section Heading (`--text-heading`): `1.625rem` (`line-height: 1.3`)
  - Body Copy (`--text-body`): `1rem` (`>= 16px` on mobile and desktop, `line-height: 1.65`)
  - Secondary / UI (`--text-sm`): `0.875rem`
- **Measure:** Editorial paragraphs constrained to `max-width: 68ch` for optimal scanability.

---

## 3. Z-Index & Layout Scale

| Token | Value | Layer |
| --- | --- | --- |
| `--z-base` | `1` | Standard content, section grids |
| `--z-sticky` | `20` | Sticky toolbars, floating HUD overlays |
| `--z-header` | `40` | Fixed glassmorphic `.site-header` |
| `--z-modal` | `60` | `.modal-backdrop` dialogs (`.skip-link` sits at `calc(var(--z-modal) + 10)`) |

- **Container:** `width: min(1060px, calc(100% - 48px))` (`calc(100% - 32px)` below `600px`)
- **Responsive Breakpoints:** Verified zero horizontal overflow at `390px`, `768px`, `1024px`, `1440px`.

---

## 4. Accessibility, Touch Targets & Interaction (CRITICAL)

- **Skip Link (`.skip-link`):** Visually hidden off-canvas until keyboard focus; jumps directly to `#top` with high-contrast accent surface and focus ring.
- **Focus States (`:focus-visible`):** Universal `2px solid var(--accent); outline-offset: 2px;` on all buttons, links, inputs, tabs, accordions, and clickable cards. Never suppress `:focus-visible` with `outline: none`.
- **Touch Targets:** Minimum `44px` height on all interactive buttons, tabs, toggles, accordion triggers, and mobile navigation links; minimum `44px x 44px` on icon-only controls (`.icon-toggle`, `.menu-toggle`, `.modal-close`, `.g3d-btn-icon`).
- **Pointer Feedback:** `cursor: pointer` on every clickable card, button, tab, and interactive control.
- **Icons (`.icon-svg`):** Crisp SVG icons only (`width: 18px; height: 18px; display: inline-block; vertical-align: middle; flex-shrink: 0; stroke: currentColor; fill: none;`). Never use emoji glyphs as UI icons.

---

## 5. Motion, Micro-Interactions & Reduced Motion

- **Hover Micro-Interactions:** `180ms–240ms` `cubic-bezier(0.22, 1, 0.36, 1)` transitions on `border-color`, `background-color`, `color`, and subtle `box-shadow` ONLY — never layout-shifting scale or geometry changes.
- **Featured Accent Glow:** `.trilemma-card.is-featured` and `.g3d-stat.is-accent` carry a refined warm `#E86A33` glow ring.
- **Scroll-Reveal:** `.reveal` starts at `opacity: 0; transform: translateY(18px);` and transitions over `0.55s cubic-bezier(0.22, 1, 0.36, 1)` to `.reveal.is-revealed` (`opacity: 1; transform: none;`).
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` immediately disables `.reveal` transforms, keyframe loops, smooth scrolling, and transitions.

---

## 6. Pre-Delivery Checklist

- [x] `ui-ux-pro-max` CLI design system & UX audit persisted
- [x] WCAG AA contrast >= 4.5:1 verified across Dark & Light modes
- [x] `.skip-link` and universal `:focus-visible` rings implemented
- [x] `44px` minimum touch targets on buttons, toggles, tabs, and mobile nav
- [x] Non-layout-shifting `180–240ms` hover states & glassmorphic scrolled header
- [x] `.reveal` / `.reveal.is-revealed` with `prefers-reduced-motion: reduce` override
- [x] Clean z-index scale (`1 / 20 / 40 / 60`) & zero horizontal overflow (`390px–1440px`)
