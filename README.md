<div align="center">

# levian.dev

**Built by me, for me.**  
A personal digital workspace for projects, game systems, interactive 3D/canvas experiments, and things in progress.

<p>
  <img src="https://img.shields.io/badge/Next.js-16-0B1015?style=flat-square&logo=nextdotjs&logoColor=E6EDF3&labelColor=111922" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-0B1015?style=flat-square&logo=react&logoColor=61DAFB&labelColor=111922" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-0B1015?style=flat-square&logo=typescript&logoColor=3178C6&labelColor=111922" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Three.js-R3F-4D7C0F?style=flat-square&logo=threedotjs&logoColor=A3E635&labelColor=111922" alt="Three.js & React Three Fiber" />
</p>

<br />

<img src="public/preview.png" alt="levian.dev hero preview with rigged 3D Sasuke stage" width="100%" />

</div>

---

## What's Inside

| Section | Overview |
| :--- | :--- |
| **`00 / Workspace`** | Two-column editorial hero with blueprint grid framing, real-time workspace specs, social channels, and an interactive **3D Sasuke stage** (`@react-three/fiber` + rigged `.glb` bone animation, palm-locked zigzag Chidori VFX, cursor head tracking, and 360° orbit controls). |
| **`01 / About`** | Personal overview structured around three core pillars (`Web & interfaces`, `Game systems`, `Scripting & data`) alongside a live **Profile Snapshot** card. |
| **`02 / Toolkit`** | Interactive technology catalog covering **JavaScript, TypeScript, Python, Luau, PHP, SQL, HTML, CSS, and Node.js** with notes on each tool. |
| **`03 / Project Archive`** | Featured project showcase starting with **Fishing Village** (Roblox fishing tycoon brief), complete with slide-over detail drawer and dedicated `/work/[slug]` pages. |
| **`04 / Journey`** | Vertical spine timeline displaying active builds and confirmed milestones as they are added. |
| **`05 / Playground`** | 68-node interactive 2D constellation mesh built on HTML5 Canvas with **Attract**, **Repel**, and **Orbit** physics modes, click impulse ripples, offscreen pause, and `prefers-reduced-motion` support. |
| **`06 / Contact`** | Direct channels card with one-click email & Discord handle copy, external links, local terminal launcher, and command palette (`Ctrl+K` / `⌘K`). |

---

## Built-in Local Terminal

Open the terminal from the navbar (`>_ Terminal`) or press `` ` `` anywhere outside an input field. Press `Ctrl+K` (or `⌘K`) for the workspace command palette.

| Command | Action |
| :--- | :--- |
| `whoami` | Display Levian's short identity readout |
| `skills` | List configured languages, web tools, and runtime |
| `projects` | Show active project archive entries |
| `contact` / `socials` | Print clickable email and active social channels |
| `ls` / `cat <file>` | Browse virtual profile files (`about.txt`, `skills.txt`, `projects.txt`, etc.) |
| `help` / `history` / `clear` / `exit` | Utility & navigation commands (`↑`/`↓` history, `Tab` autocomplete) |

---

## Project Structure

```text
portofolio/
├── public/
│   ├── models/sasuke.glb          # Rigged 3D Sasuke model
│   ├── projects/fishing-village.jpg
│   └── preview.png                # README hero preview
├── src/
│   ├── app/
│   │   ├── globals.css            # Design tokens, layout, responsive rules
│   │   ├── layout.tsx             # Metadata & variable font loading
│   │   ├── page.tsx               # Main entry route
│   │   ├── work/[slug]/page.tsx   # Dynamic project case-study pages
│   │   ├── robots.ts / sitemap.ts # Indexing routes
│   │   └── not-found.tsx
│   ├── components/
│   │   ├── PortfolioClient.tsx    # Hero, About, Toolkit, Projects, Journey, Playground, Contact, Palette
│   │   ├── SasukeStage.tsx        # Three.js / R3F rigged GLB stage & volumetric Chidori VFX
│   │   ├── Terminal.tsx           # Safe allowlisted local profile shell
│   │   └── Icon.tsx               # UI iconography
│   └── data/
│       └── profile.ts             # Single source of truth for profile, skills, projects & links
└── next.config.ts
```

---

## Getting Started

**Requirements:** Node.js `20.9+` and `npm`.

```bash
# 1. Clone repository
git clone https://github.com/Levianszee/portofolio.git
cd portofolio

# 2. Install dependencies
npm install

# 3. Start local dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

```bash
npm run dev        # Run local development server
npm run lint       # Run ESLint checks
npm run typecheck  # Run TypeScript compiler check (tsc --noEmit)
npm run build      # Create optimized production build
npm run start      # Serve production build
```

---

## Customization & Deployment

- **Content:** Edit [`src/data/profile.ts`](src/data/profile.ts) to update bio, skills, projects, timeline milestones, or social channels. Empty optional fields stay cleanly hidden.
- **Deployment:** Ready for [Vercel](https://vercel.com) or any Node-compatible host. Set `NEXT_PUBLIC_SITE_URL` to your canonical domain (e.g. `https://levian.dev`) for OpenGraph, `robots.txt`, and `sitemap.xml`.

---

## Contact

- **Email:** [mdesta416@gmail.com](mailto:mdesta416@gmail.com)
- **Instagram:** [@mhmmddsta.__](https://www.instagram.com/mhmmddsta.__/)
- **TikTok:** [@idkhwboy](https://www.tiktok.com/@idkhwboy)
- **Discord:** `imshyt`
- **Donate:** [bagibagi.co/leviann](https://bagibagi.co/leviann)
