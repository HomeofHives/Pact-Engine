# Domain: Design, UI & Web Animation

## Purpose & Scope

The Design Domain brings living, interactive frontends to life: token architectures, distinctive visual styling, shadcn/ui components, accessible palettes, brand consistency, presentations, and fluid web animations with micro-interactions.

## Assigned Roles (`agents/registry.md`)

- **Primary:** `designer`
- **Supporting:** `developer`

## Skills in this Domain

| Skill | Description | Location |
| :--- | :--- | :--- |
| `web-animation` | Living UI motion: micro-interactions, magnetic buttons, spring physics, exit transitions | `skills/web-animation/SKILL.md` |
| `frontend-design` | Distinctive, intentional UI design avoiding generic AI aesthetics | `skills/frontend-design/SKILL.md` |
| `redesign-existing-projects` | Upgrading existing app design without breaking underlying code | `skills/redesign-existing-projects/SKILL.md` |
| `shadcn` | shadcn/ui component integration, presets, and customization | `skills/shadcn/SKILL.md` |
| `ui-styling` | Accessible styling with shadcn/ui and Tailwind CSS | `skills/ui-styling/SKILL.md` |
| `ui-ux-pro-max` | Comprehensive UI/UX intelligence: design styles, font pairings, color palettes | `skills/ui-ux-pro-max/SKILL.md` |
| `design-system` | Token architecture: primitive → semantic → component tokens, CSS variables | `skills/design-system/SKILL.md` |
| `brand` | Brand voice, messaging frameworks, visual consistency | `skills/brand/SKILL.md` |
| `design` | Comprehensive brand identity, logos, corporate identity programs, social assets | `skills/design/SKILL.md` |
| `banner-design` | Banner design for website heroes, social ads, marketing, and print | `skills/banner-design/SKILL.md` |
| `slides` | Strategic interactive HTML presentations with Chart.js and design tokens | `skills/slides/SKILL.md` |

## MCP Plugins & Servers

- **`chrome-devtools`** (`plugins/chrome-devtools/plugin.json`): Live browser inspection, DOM styles, rendering performance, and frame rates.
- **`context7`** (`plugins/context7/plugin.json`): Documentation lookup for Motion (`motion/react`), GSAP, Tailwind, and UI component libraries.

## Compilation Profile

```bash
node bin/pact.js sync --profile design --targets all
```
