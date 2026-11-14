---
name: web-animation
description: Web animations, smooth UI transitions, micro-interactions, magnetic buttons, layout morphing, spring physics, and living UI components using Motion, GSAP, and Tailwind CSS.
---

# Skill: Web Animations & UI Interactivity

## Trigger

- Requests to add website animations, micro-interactions, button animations, or smooth transitions
- Making a static UI feel alive with interactive feedback, spring physics, or gesture animations
- Implementing page transitions, modal enter/exit transitions, layout morphing, or accordion expands
- Adding scroll-triggered reveals, staggered list animations, loading shimmers, or floating badges
- Optimizing web animation frame rates (60fps/120fps) or fixing animation layout thrashing

## Scope

Covers declarative and imperative web motion across React, Vite, Next.js, and vanilla web stacks:
- **Motion (`motion/react`, formerly Framer Motion):** Declarative component animations, spring physics, gestures (`whileHover`, `whileTap`), layout animations (`layout`, `layoutId`), and exit transitions (`AnimatePresence`).
- **GSAP (GreenSock):** Complex multi-step timelines, scroll-driven scrubbing (`ScrollTrigger`), SVG path morphing, and staggered choreographies.
- **Tailwind CSS & CSS Transitions:** Lightweight micro-interactions (button hover elevation, ring pulses, active presses, badge glows, skeleton shimmers).
- **Accessibility & Performance:** `prefers-reduced-motion` compliance, GPU-accelerated properties (`transform`, `opacity`), and avoiding layout thrashing.
Does not replace static graphic design (`skills/frontend-design/SKILL.md`) or design token architecture (`skills/design-system/SKILL.md`).

## Procedure

1. **Stack & Tooling Discovery:** Inspect `package.json` for animation libraries (`motion`, `framer-motion`, `gsap`, `tailwindcss`, `lucide-react`). If no library is installed and lightweight interactions are needed, prioritize Tailwind/CSS transitions; if declarative physics or layout morphing is required, install `motion` (`npm i motion`).
2. **Micro-Interactions (Button & Interactive Element Feedback):**
   - **Hover & Tap Feedback:** Apply subtle spring scale transforms (`whileHover={{ scale: 1.02 }}`, `whileTap={{ scale: 0.98 }}`) with snappy springs (`stiffness: 400`, `damping: 17`).
   - **Magnetic Button Effect:** Calculate mouse offset from button center on `onMouseMove` and apply damped translation (`x`, `y`) returning to origin on `onMouseLeave`.
   - **Active State Indicators:** Use layout morphing (`layoutId="activeTab"`) for seamless sliding pill indicators under navigation items.
3. **State & Modal Transitions:**
   - Wrap conditional elements in `<AnimatePresence mode="wait">` to ensure smooth exit animations before entering new content.
   - Define paired entry/exit variants: initial state (opacity 0, scale 0.96, y: 8), animate state (opacity 1, scale 1, y: 0), and exit state (opacity 0, scale 0.96, y: 4).
4. **Scroll & Stagger Choreography:**
   - Use `whileInView={{ opacity: 1, y: 0 }}` with `viewport={{ once: true, margin: "-50px" }}` for viewport reveals.
   - Apply container stagger variants (`staggerChildren: 0.08`, `delayChildren: 0.1`) so lists and grids reveal with organic rhythm rather than popping all at once.
5. **Living UI Accents:**
   - **Skeleton Shimmers:** Add linear gradient animations (`bg-gradient-to-r from-muted via-muted/50 to-muted animate-shimmer`) for smooth loading states.
   - **Floating / Ambient Motion:** Apply subtle looping sine-wave transforms (`y: [-4, 4, -4]`, `transition: { repeat: Infinity, duration: 4, ease: "easeInOut" }`) to hero badges or illustrative elements.
6. **Performance & Hardware Acceleration Guardrails:**
   - Animate **only composite properties**: `transform` (`scale`, `translate3d`, `rotate`) and `opacity`. Never animate layout-triggering properties (`width`, `height`, `top`, `left`, `margin`, `padding`).
   - Add `will-change: transform` or `transform: translateZ(0)` sparingly on high-frequency animating elements.
7. **Accessibility (`prefers-reduced-motion`):**
   - Always wrap motion components or CSS transitions with reduced-motion checks (e.g. `useReducedMotion()` from Motion or `@media (prefers-reduced-motion: reduce)` in CSS) to disable translations and rely solely on subtle opacity fades.
8. **Verification:**
   - Test interaction smoothness in local dev preview. Inspect rendering performance via `chrome-devtools` performance tracing if framerate drops occur.

## Boundaries

- Never block user interaction or form submission behind long or unskippable animations (keep micro-interactions under 200–300ms).
- Never animate layout properties directly without transforms, which triggers costly browser reflows and jank.
- Never force intense motion on users who have `prefers-reduced-motion: reduce` configured in their OS.

## Outputs

- Animated component code with spring/timing parameters and Tailwind utility classes.
- Accessible fallbacks for reduced motion environments.
- Performance validation notes confirming GPU transform acceleration.
