# levian.dev design system

## Direction

The site is a personal digital workspace rather than a Fishing Village landing page. Its composition moves from a two-column identity intro and interactive SVG graph to an editorial biography, optional technology inventory, single-project feature, chronological journey, a small canvas study, and contact. Sections use different anatomy and widths; full-width surfaces separate some chapters from the narrower project archive.

## Palette

| Token | Value | Use |
|---|---|---|
| Canvas | `#0B1015` | Main page |
| Surface | `#111922` | Navigation chapters and panels |
| Raised surface | `#151E28` | Secondary states |
| Border | `#27323D` | Structure and separators |
| Primary text | `#E6EDF3` | Headings and body |
| Secondary text | `#AEBBC8` | Supporting prose |
| Accent base | `#4D7C0F` | Filled actions, developer domain hue |
| Accent bright | `#A3E635` | Focus, graph selection and small highlights |

The olive brand hue follows the AntiSlopUI developer-tools domain table; the existing portfolio already used olive. Body-sized muted text is `#AEBBC8` on `#0B1015` (approximately 9:1 contrast); the lighter secondary surface still clears WCAG AA. White on the olive action is above 5:1. Small olive labels use the lighter `#B7EE6B` against dark surfaces. Focus uses a 3px `#A3E635` outline. Values are documented in `src/app/globals.css`.

## Type and layout

Use Bricolage Grotesque Variable for display and Inter Variable for body, a pair retained from the existing app and aligned with the developer-portfolio display table. Mono is reserved for code-like coordinates and control hints. Body copy keeps a readable measure; hero is split asymmetrically, project entries adapt to the confirmed project count, and timeline/biography use distinct editorial structures. The single current project receives a wide media/text feature rather than a half-empty two-column grid.

## Interaction

The fixed solid navigation has a scroll progress rule, active section state and compact mobile menu. The SVG graph has keyboard-selectable nodes and descriptive content. Project notes and palette/terminal overlays restore focus, close with Escape, and trap keyboard focus. The particle study is explicitly a website experiment and pauses offscreen or under reduced motion. Empty profile data never renders as fake skills, dates, metrics, infrastructure or social links.

## Data boundary

`src/data/profile.ts` is the production source of truth. It has an editable schema for profile, links, skills, projects, experience, education, certifications, interests, setup, workflow and playground. The bundled project brief is marked in development and does not claim completed implementation. `PERSONAL_DATA_REQUIRED.md` inventories missing owner-supplied facts. GitHub integration is not configured; no GitHub activity is claimed.
