"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { siDiscord, siGithub, siInstagram, siTiktok } from "simple-icons";
import { Icon } from "@/components/Icon";
import { MusicPlayer } from "@/components/MusicPlayer";
import { Terminal } from "@/components/Terminal";
import { profile, navigation } from "@/data/profile";

const SasukeStage = dynamic(() => import("@/components/SasukeStage").then((mod) => mod.SasukeStage), {
  ssr: false,
  loading: () => (
    <div className="identity-graph-wrap sasuke-stage-wrap">
      <div className="graph-caption">
        <span className="graph-caption-title"><span className="status-pip" aria-hidden="true"/>SASUKE / 3D STAGE</span>
        <span>LOADING 3D SCENE</span>
      </div>
      <div className="sasuke-canvas-stage sasuke-fallback">
        <span>INITIALIZING THREE.JS</span>
      </div>
      <div className="graph-detail sasuke-footer">
        <div className="graph-detail-head">
          <span className="graph-detail-index">MODEL / UCHIHA SASUKE</span>
          <span className="graph-detail-meta">THREE.JS · REALTIME 3D</span>
        </div>
      </div>
    </div>
  ),
});

function launchTerminal() { window.dispatchEvent(new CustomEvent("portfolio:terminal-open")); }
function launchPalette() { window.dispatchEvent(new CustomEvent("portfolio:palette-open")); }
function toggleMusic() { window.dispatchEvent(new CustomEvent("portfolio:music-toggle")); }
function nextMusicTrack() { window.dispatchEvent(new CustomEvent("portfolio:music-next")); }

function PortfolioNavigation() {
  const [active, setActive] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const targets = navigation.map(({ href }) => document.querySelector(href)).filter((node): node is Element => Boolean(node));
    const observer = new IntersectionObserver((entries) => {
      const candidate = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (candidate?.target.id) setActive(candidate.target.id);
    }, { rootMargin: "-20% 0px -55% 0px", threshold: [0, 0.1, 0.25, 0.5] });
    targets.forEach((target) => observer.observe(target));
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const available = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(available > 0 ? Math.min(100, (window.scrollY / available) * 100) : 0);
      });
    };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
    return () => { observer.disconnect(); window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);
  return <header className="portfolio-header"><div className="scroll-progress" style={{ transform: `scaleX(${progress / 100})` }} aria-hidden="true"/><nav className="portfolio-nav" aria-label="Primary navigation">
    <a className="portfolio-wordmark" href="#home" aria-label="levian.dev home">levian<span>.</span>dev</a>
    <button className="mobile-nav-toggle" type="button" aria-expanded={menuOpen} aria-controls="portfolio-nav-links" aria-label={menuOpen ? "Close navigation" : "Open navigation"} onClick={() => setMenuOpen((open) => !open)}><Icon name={menuOpen ? "close" : "menu"}/></button>
    <ul id="portfolio-nav-links" className={menuOpen ? "is-open" : ""}>{navigation.map((item) => <li key={item.href}><a className={active === item.href.slice(1) ? "is-active" : ""} aria-current={active === item.href.slice(1) ? "location" : undefined} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a></li>)}<li className="nav-tools"><button type="button" className="nav-command" onClick={launchPalette}><span>⌘K</span></button><button className="nav-terminal-button" type="button" onClick={launchTerminal}><span aria-hidden="true">&gt;_</span> Terminal</button></li></ul>
  </nav></header>;
}

function isHttpUrl(value: string) { return /^https?:\/\//i.test(value); }

function Hero() {
  const { profile: person, socialLinks } = profile;
  const [domainName, ...domainRest] = person.domain.split(".");
  const activeProject = profile.projects[0];
  const socials = [
    ["GitHub", socialLinks.github, siGithub.path],
    ["Instagram", socialLinks.instagram, siInstagram.path],
    ["Discord", socialLinks.discord, siDiscord.path],
    ["TikTok", socialLinks.tiktok, siTiktok.path],
    ["LinkedIn", socialLinks.linkedin, "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM3.56 9h3.556v11.452H3.56zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0z"],
    ["Donate", socialLinks.bagibagi, "M4 4h16v16H4V4zm2 2v12h12V6H6zm2 3h8v1.5H8V9zm0 3h8v1.5H8V12zm0 3h5v1.5H8V15z"],
  ] as const;
  return <section className="personal-hero" id="home" aria-labelledby="hero-title">
    <div className="hero-topbar" aria-hidden="true">
      <span>00 / WORKSPACE</span>
      <span>{profile.skills.length} TOOLS · {profile.projects.length} {profile.projects.length === 1 ? "PROJECT" : "PROJECTS"} · LOCAL SHELL</span>
    </div>
    <div className="hero-layout">
      <div className="hero-copy">
        <p className="hero-kicker"><span className="status-pip" aria-hidden="true"/><span>PERSONAL DIGITAL WORKSPACE</span><span className="hero-kicker-rule"/></p>
        <h1 id="hero-title">{domainName}{domainRest.length > 0 && <><span>.</span>{domainRest.join(".")}</>}</h1>
        {person.title && <p className="hero-role">{person.title}</p>}
        <p className="hero-intro">{person.intro}</p>
        {(profile.skills.length > 0 || activeProject) && <dl className="hero-specs" aria-label="Workspace overview">
          {profile.skills.length > 0 && <div><dt>TOOLKIT</dt><dd>{profile.skills.length} languages &amp; tools</dd></div>}
          {activeProject && <div><dt>ACTIVE BRIEF</dt><dd>{activeProject.name}</dd></div>}
          {activeProject?.status && <div><dt>STATUS</dt><dd>{activeProject.status}</dd></div>}
        </dl>}
        {person.currentFocus && <p className="hero-focus"><span>CURRENT FOCUS</span>{person.currentFocus}</p>}
        <div className="hero-actions">
          <a className="button-primary" href="#projects">Explore projects <Icon name="arrow"/></a>
          <button className="button-secondary" type="button" onClick={launchTerminal}><span aria-hidden="true">&gt;_</span> Open terminal</button>
          {person.resume && <a className="button-text" href={person.resume} download>Download CV</a>}
        </div>
        {socials.some(([, value]) => value) && <ul className="hero-socials" aria-label="Social links">{socials.filter(([, value]) => value).map(([name, value, path]) => <li key={name}>{isHttpUrl(value) ? <a href={value} target="_blank" rel="noreferrer" aria-label={name}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={path}/></svg><span>{name}</span></a> : <a href="#contact" aria-label={`${name}: ${value}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={path}/></svg><span>{value}</span></a>}</li>)}</ul>}
        <button className="palette-hint" type="button" onClick={launchPalette}>Explore the workspace <kbd>Ctrl K</kbd></button>
      </div>
      <SasukeStage/>
    </div>
    <a className="hero-scroll" href="#about"><span>SCROLL TO EXPLORE</span><span aria-hidden="true">↓</span></a>
  </section>;
}

function SectionHeading({ id, number, label, title, description }: { id: string; number: string; label: string; title: string; description: string }) { return <div className="section-heading"><p className="section-kicker">{number}<span> / </span>{label}</p><h2 id={id}>{title}</h2><p>{description}</p></div>; }

function About() {
  const person = profile.profile;
  const configuredSetup = [profile.setup.computer, profile.setup.operatingSystem, ...profile.setup.hardware, ...profile.setup.software, ...profile.setup.environment].filter(Boolean);
  const portrait = person.photo;
  const activeProject = profile.projects[0];
  const languages = profile.skills.filter((skill) => skill.category === "Languages").map((skill) => skill.name);
  const webRuntime = profile.skills.filter((skill) => skill.category !== "Languages").map((skill) => skill.name);
  const channels = [
    person.email ? "Email" : "",
    profile.socialLinks.instagram ? "Instagram" : "",
    profile.socialLinks.discord ? "Discord" : "",
    profile.socialLinks.tiktok ? "TikTok" : "",
    profile.socialLinks.github ? "GitHub" : "",
    profile.socialLinks.linkedin ? "LinkedIn" : "",
    profile.socialLinks.bagibagi ? "Donate" : "",
  ].filter(Boolean);
  const focusPillars = [
    {
      index: "01",
      title: "Web & interfaces",
      stack: ["HTML", "CSS", "JavaScript", "TypeScript", "Node.js"].filter((name) => profile.skills.some((skill) => skill.name === name)).join(" · "),
      note: "Building responsive dark-mode layouts, interactive interfaces, and small front-end experiments.",
    },
    {
      index: "02",
      title: "Game systems",
      stack: profile.skills.some((skill) => skill.name === "Luau") ? "Luau · Roblox" : "Roblox",
      note: activeProject ? `Prototyping gameplay loops, inventory, trading, and progression — starting with the ${activeProject.name} concept.` : "Prototyping gameplay loops, progression, and interactive systems.",
    },
    {
      index: "03",
      title: "Scripting & data",
      stack: ["Python", "PHP", "SQL"].filter((name) => profile.skills.some((skill) => skill.name === name)).join(" · "),
      note: "Writing backend scripts, relational queries, and practical tools as projects call for them.",
    },
  ];
  return <section className="about-section content-wrap" id="about" aria-labelledby="about-title">
    <SectionHeading
      id="about-title"
      number="01"
      label="ABOUT"
      title="Built by me, for me."
      description="A personal corner of the web for code, game concepts, and things still in progress."
    />
    <div className={portrait ? "about-editorial has-portrait" : "about-editorial"}>
      {portrait && <div className="about-portrait"><Image src={portrait} alt={`${person.name} portrait`} width={440} height={540}/></div>}
      <div className="about-story">
        <p className="about-lead">{person.biography || "Working across web interfaces, backend scripting, and Roblox game systems — keeping projects, tools, and rough ideas in one place."}</p>
        {person.background && <p>{person.background}</p>}
        <ol className="about-pillars" aria-label="Core areas of focus">
          {focusPillars.map((pillar) => <li key={pillar.index}>
            <span className="about-pillar-index">{pillar.index}</span>
            <div className="about-pillar-body">
              <div className="about-pillar-head">
                <h3>{pillar.title}</h3>
                {pillar.stack && <span>{pillar.stack}</span>}
              </div>
              <p>{pillar.note}</p>
            </div>
          </li>)}
        </ol>
        <div className="about-focus">
          <span>NOW</span>
          <p>{person.currentFocus || (activeProject ? `Shaping the ${activeProject.name} brief and refining ${person.domain}.` : `Refining ${person.domain} and exploring new builds.`)}</p>
        </div>
        {person.goals.length > 0 && <div className="about-facts"><h3>Looking ahead</h3><ul>{person.goals.map((goal) => <li key={goal}>{goal}</li>)}</ul></div>}
      </div>
      <aside className="about-margin">
        <div className="about-card">
          <div className="about-card-head">
            <span><span className="status-pip" aria-hidden="true"/>PROFILE / SNAPSHOT</span>
            <span>{person.domain.toUpperCase()}</span>
          </div>
          <dl className="about-specs">
            <div><dt>HANDLE</dt><dd>{person.name}</dd></div>
            <div><dt>DOMAIN</dt><dd>{person.domain}</dd></div>
            {languages.length > 0 && <div><dt>LANGUAGES</dt><dd>{languages.join(" · ")}</dd></div>}
            {webRuntime.length > 0 && <div><dt>WEB &amp; RUNTIME</dt><dd>{webRuntime.join(" · ")}</dd></div>}
            {activeProject && <div><dt>ACTIVE BRIEF</dt><dd>{activeProject.name}{activeProject.status ? ` · ${activeProject.status}` : ""}</dd></div>}
            {channels.length > 0 && <div><dt>CHANNELS</dt><dd>{channels.join(" · ")}</dd></div>}
          </dl>
          <div className="about-card-actions">
            <button type="button" onClick={launchTerminal}><span aria-hidden="true">&gt;_</span> Run terminal</button>
            <a href="#skills">Toolkit <Icon name="arrow"/></a>
          </div>
        </div>
        {profile.interests.length > 0 && <div className="about-extra"><h3>Interests</h3><ul>{profile.interests.map((interest) => <li key={interest}>{interest}</li>)}</ul></div>}
        {profile.setup.hobbies.length > 0 && <div className="about-extra"><h3>Outside the editor</h3><ul>{profile.setup.hobbies.map((hobby) => <li key={hobby}>{hobby}</li>)}</ul></div>}
        {configuredSetup.length > 0 && <div className="about-extra"><h3>Setup</h3><ul>{configuredSetup.map((item) => <li key={item}>{item}</li>)}</ul></div>}
      </aside>
    </div>
  </section>;
}

function Skills() {
  const [selected, setSelected] = useState<string | null>(null);

  const categories = [...new Set(profile.skills.map((skill) => skill.category))];
  const current = profile.skills.find((skill) => skill.name === selected) ?? profile.skills[0];
  const relatedProjects = current ? profile.projects.filter((project) => project.technologies.includes(current.name)) : [];
  return <section className="skills-section" id="skills" aria-labelledby="skills-title"><div className="content-wrap"><SectionHeading id="skills-title" number="02" label="TOOLKIT" title="Tools, with context." description="Technologies belong here when they are part of Levian’s actual practice. Select one to see personal notes and related work."/>{profile.skills.length ? <div className="skill-layout"><div className="skill-catalog">{categories.map((category) => <section key={category} className="skill-group"><h3>{category}</h3><ul>{profile.skills.filter((skill) => skill.category === category).map((skill) => <li key={skill.name}><button type="button" aria-pressed={current.name === skill.name} onClick={() => setSelected(skill.name)}>{technologyIcon(skill.name, skill.icon)}{skill.name}<span>↗</span></button></li>)}</ul></section>)}</div><aside className="skill-note" aria-live="polite"><span>SELECTED TECHNOLOGY</span><h3>{current.name}</h3><p>{current.description || "No description added yet."}</p>{current.usage && <p>{current.usage}</p>}{relatedProjects.length > 0 && <><h4>Related projects</h4><ul>{relatedProjects.map((project) => <li key={project.slug}><a href={`#${project.slug}`}>{project.name}</a></li>)}</ul></>}</aside></div> : <p className="skill-empty">The technology list is intentionally unfilled until Levian confirms which tools belong here.</p>}</div></section>;
}

const technologyIcons: Record<string, string> = { javascript: "https://cdn.simpleicons.org/javascript/F7DF1E", typescript: "https://cdn.simpleicons.org/typescript/3178C6", python: "https://cdn.simpleicons.org/python/3776AB", react: "https://cdn.simpleicons.org/react/61DAFB", nextjs: "https://cdn.simpleicons.org/nextdotjs/FFFFFF", lua: "https://cdn.simpleicons.org/lua/5B8DEF", luau: "https://cdn.simpleicons.org/lua/5B8DEF", php: "https://cdn.simpleicons.org/php/8993BE", roblox: "https://cdn.simpleicons.org/roblox/FFFFFF", git: "https://cdn.simpleicons.org/git/F05032", github: "https://cdn.simpleicons.org/github/FFFFFF", figma: "https://cdn.simpleicons.org/figma/F24E1E", blender: "https://cdn.simpleicons.org/blender/E87D0D", html: "https://cdn.simpleicons.org/html5/E34F26", css: "https://cdn.simpleicons.org/css/38BDF8", node: "https://cdn.simpleicons.org/nodedotjs/5FA04E", nodejs: "https://cdn.simpleicons.org/nodedotjs/5FA04E" };
function technologyIcon(name: string, explicitIcon?: string) { const src = explicitIcon || technologyIcons[name.toLowerCase().replace(/[^a-z0-9]/g, "")]; return src ? <Image src={src} alt="" width={18} height={18} unoptimized/> : <span className="skill-initial" aria-hidden="true">{name.slice(0, 1)}</span>; }

function ProjectVisual({ project }: { project: (typeof profile.projects)[number] }) { if (project.screenshot) return <div className="project-visual"><Image src={project.screenshot} alt={`${project.name} project screenshot`} fill sizes="(max-width: 760px) 100vw, 48vw"/></div>; return <div className="project-visual project-visual-placeholder" aria-label={`${project.name}, a project in development`}><svg viewBox="0 0 520 360" aria-hidden="true"><path d="M0 240c72-71 107-63 157-29s88 39 132-2 82-79 127-47 73 71 104 35v163H0Z"/><path className="water-line" d="M0 280c72-32 128-31 203-1s133 29 199 0 80-30 118-17M0 316c73-25 139-20 204 4s123 19 182-1 95-23 134-11"/><path className="village-line" d="M67 226v-48l36-27 37 27v58m-63-51h53m147 6v-39l35-25 34 25v49m-57-31h45"/><circle cx="105" cy="143" r="3"/><circle cx="325" cy="130" r="3"/></svg><span className="visual-coordinate">PROJECT BRIEF / 01</span><span className="visual-title">Fishing<br/>Village</span><span className="visual-caption">Concept · in development</span></div>; }
function Projects() {
  const [filter, setFilter] = useState("All"); const [active, setActive] = useState<(typeof profile.projects)[number] | null>(null); const returnFocus = useRef<HTMLElement | null>(null);
  const categories = ["All", ...new Set(profile.projects.map((project) => project.category))];
  const projects = profile.projects.filter((project) => filter === "All" || project.category === filter);
  useEffect(() => { if (!active) return; document.body.style.overflow = "hidden"; const close = (event: KeyboardEvent) => { if (event.key === "Escape") setActive(null); }; window.addEventListener("keydown", close); requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(".project-drawer-close")?.focus()); return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", close); returnFocus.current?.focus(); }; }, [active]);
  useEffect(() => { const open = (event: Event) => { const slug = (event as CustomEvent<string>).detail; const project = profile.projects.find((item) => item.slug === slug); if (project) setActive(project); }; window.addEventListener("portfolio:project-open", open); return () => window.removeEventListener("portfolio:project-open", open); }, []);
  return <section className="projects-section content-wrap" id="projects" aria-labelledby="projects-title"><SectionHeading id="projects-title" number="03" label="PROJECT ARCHIVE" title="A few things in progress." description="Project notes and case studies, starting with a confirmed brief. Screenshots, links, and personal contribution details are included only when supplied."/><div className="project-toolbar"><div className="project-filters" role="group" aria-label="Filter projects by category">{categories.map((category) => <button key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(category)}>{category}<span>{category === "All" ? profile.projects.length : profile.projects.filter((project) => project.category === category).length}</span></button>)}</div><span>{projects.length} {projects.length === 1 ? "PROJECT" : "PROJECTS"}</span></div>{projects.length ? <div className="project-list">{projects.map((project, index) => <article id={project.slug} className="project-entry" key={project.slug} style={{ "--project-index": index } as React.CSSProperties}><button className="project-open" type="button" onClick={(event) => { returnFocus.current = event.currentTarget; setActive(project); }}><ProjectVisual project={project}/></button><div className="project-copy"><p className="project-overline">{project.category} <span>/</span> {project.status || "Project"}</p><h3>{project.name}</h3><p>{project.summary}</p><div className="project-footer"><ul aria-label={`${project.name} technologies`}>{project.technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul><button type="button" onClick={(event) => { returnFocus.current = event.currentTarget; setActive(project); }}>Read brief <Icon name="arrow"/></button></div></div></article>)}</div> : <p className="projects-empty">No projects match this category.</p>}{active && <div className="project-drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setActive(null); }}><section className="project-drawer" role="dialog" aria-modal="true" aria-labelledby="project-drawer-title" onKeyDown={(event) => { if (event.key !== "Tab") return; const nodes = event.currentTarget.querySelectorAll<HTMLElement>('a[href],button:not([disabled])'); const first = nodes[0], last = nodes[nodes.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); } }}><header><p>PROJECT NOTE / {active.category.toUpperCase()}</p><button className="project-drawer-close" type="button" onClick={() => setActive(null)} aria-label="Close project details"><Icon name="close"/></button></header><div className="project-drawer-content"><ProjectVisual project={active}/><p className="project-overline">{active.status || "Project"}{active.year ? ` / ${active.year}` : ""}</p><h2 id="project-drawer-title">{active.name}</h2><p className="drawer-summary">{active.overview || active.summary}</p>{([ ["Objective", active.problem], ["My contribution", active.contribution], ["Process", active.process], ["Technical architecture", active.architecture], ["Challenges", active.challenges], ["Results", active.results], ["Next", active.future] ] as const).filter(([, text]) => text).map(([title, text]) => <section className="drawer-block" key={title}><h3>{title}</h3><p>{text}</p></section>)}{active.technologies.length > 0 && <p className="drawer-tech">{active.technologies.join(" · ")}</p>}{active.repository && <a className="drawer-link" href={active.repository} target="_blank" rel="noreferrer">Source repository <Icon name="external"/></a>}{active.demo && <a className="drawer-link" href={active.demo} target="_blank" rel="noreferrer">Live project <Icon name="external"/></a>}</div></section></div>}</section>;
}

function Journey() {
  const customEntries = [
    ...profile.education.map((entry) => ({ date: entry.dates, title: entry.qualification, place: entry.institution, note: entry.details || "", kind: "Education" })),
    ...profile.experience.map((entry) => ({ date: entry.dates, title: entry.role, place: entry.organization, note: entry.summary, kind: "Experience" })),
    ...profile.certifications.map((entry) => ({ date: entry.date || "", title: entry.name, place: entry.issuer, note: "", kind: "Certification" })),
    ...profile.achievements.map((entry) => ({ date: entry.date || "", title: entry.name, place: entry.organization || "", note: entry.description || "", kind: "Milestone" })),
  ].filter((entry) => entry.title).sort((a, b) => a.date.localeCompare(b.date));
  const activeProject = profile.projects[0];
  const fallbackEntries = [
    {
      date: "CURRENT",
      kind: "Workspace",
      title: profile.profile.domain,
      place: "Built by me, for me.",
      note: "Putting together a personal workspace with a rigged Three.js 3D stage, local shell, toolkit index, and project archive.",
    },
    ...(activeProject ? [{
      date: activeProject.status ? activeProject.status.toUpperCase() : "ACTIVE",
      kind: activeProject.category,
      title: activeProject.name,
      place: "Roblox · Luau",
      note: activeProject.summary,
    }] : []),
    ...(profile.skills.length > 0 ? [{
      date: "ONGOING",
      kind: "Practice",
      title: "Web, scripting & data",
      place: `${profile.skills.length} active languages & tools`,
      note: `Working across ${profile.skills.map((skill) => skill.name).join(", ")} as projects and experiments take shape.`,
    }] : []),
  ];
  const entries = customEntries.length > 0 ? customEntries : fallbackEntries;
  return <section className="journey-section" id="journey" aria-labelledby="journey-title"><div className="content-wrap"><SectionHeading id="journey-title" number="04" label="JOURNEY" title="Where things stand." description="Active builds, ongoing practice, and verified milestones logged as they happen."/><ol className="journey-list">{entries.map((entry, index) => <li key={`${entry.kind}-${entry.title}-${index}`}><span className="journey-date">{entry.date || entry.kind}</span><div className="journey-card"><p>{entry.kind.toUpperCase()}</p><h3>{entry.title}</h3>{entry.place && <h4>{entry.place}</h4>}{entry.note && <p className="journey-note">{entry.note}</p>}</div></li>)}</ol></div></section>;
}

type FieldMode = "attract" | "repel" | "orbit";

function seededUnit(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const PARTICLE_COUNT = 68;

function Playground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const pulseRef = useRef<{ x: number; y: number; radius: number; alpha: number }>({ x: 0, y: 0, radius: 0, alpha: 0 });
  const redrawRef = useRef<() => void>(() => {});
  const [mode, setMode] = useState<FieldMode>("attract");
  const modeRef = useRef<FieldMode>("attract");
  const [running, setRunning] = useState(true);
  const [seed, setSeed] = useState(1);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [motionOverride, setMotionOverride] = useState(false);

  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { const media = window.matchMedia("(prefers-reduced-motion: reduce)"); const update = () => setReduced(media.matches); update(); media.addEventListener("change", update); return () => media.removeEventListener("change", update); }, []);
  useEffect(() => { const node = sectionRef.current; if (!node) return; const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "120px" }); observer.observe(node); return () => observer.disconnect(); }, []);

  const isAnimating = running && (!reduced || motionOverride);

  const fallbackGraph = useMemo(() => {
    const pts = Array.from({ length: 42 }, (_, i) => ({
      x: 24 + seededUnit(seed * 97 + i * 3 + 1) * 552,
      y: 24 + seededUnit(seed * 97 + i * 3 + 2) * 312,
      r: i % 6 === 0 ? 2.6 : 1.5,
    }));
    const edges: Array<{ x1: number; y1: number; x2: number; y2: number; opacity: number }> = [];
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < 105) edges.push({ x1: pts[i].x, y1: pts[i].y, x2: pts[j].x, y2: pts[j].y, opacity: Number(((1 - d / 105) * 0.34).toFixed(2)) });
      }
    }
    return { pts, edges };
  }, [seed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    let width = canvas.clientWidth || 600;
    let height = canvas.clientHeight || 360;

    const nodes = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const angle = seededUnit(seed * 131 + i * 5 + 3) * Math.PI * 2;
      const speed = 0.25 + seededUnit(seed * 131 + i * 5 + 4) * 0.45;
      return {
        x: seededUnit(seed * 131 + i * 5 + 1) * width,
        y: seededUnit(seed * 131 + i * 5 + 2) * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        major: i % 7 === 0,
      };
    });

    const animate = isAnimating && visible;
    const linkDist = 104;
    const pointerRange = 156;

    const renderFrame = (stepPhysics: boolean) => {
      context.clearRect(0, 0, width, height);
      const ptr = pointerRef.current;
      const pulse = pulseRef.current;
      const currentMode = modeRef.current;

      if (stepPhysics) {
        for (let i = 0; i < nodes.length; i++) {
          const p = nodes[i];
          if (ptr.active) {
            const dx = ptr.x - p.x;
            const dy = ptr.y - p.y;
            const d2 = dx * dx + dy * dy;
            if (d2 > 4 && d2 < pointerRange * pointerRange) {
              const d = Math.sqrt(d2);
              const force = (1 - d / pointerRange) * 0.24;
              if (currentMode === "attract") {
                p.vx += (dx / d) * force;
                p.vy += (dy / d) * force;
              } else if (currentMode === "repel") {
                p.vx -= (dx / d) * force * 1.45;
                p.vy -= (dy / d) * force * 1.45;
              } else {
                p.vx += (-dy / d) * force * 1.3 + (dx / d) * force * 0.18;
                p.vy += (dx / d) * force * 1.3 + (dy / d) * force * 0.18;
              }
            }
          } else if (currentMode === "orbit") {
            const cx = width * 0.5;
            const cy = height * 0.5;
            const dx = cx - p.x;
            const dy = cy - p.y;
            const d = Math.hypot(dx, dy) || 1;
            p.vx += (-dy / d) * 0.035 + (dx / d) * 0.008;
            p.vy += (dx / d) * 0.035 + (dy / d) * 0.008;
          }

          if (pulse.alpha > 0.02) {
            const dx = p.x - pulse.x;
            const dy = p.y - pulse.y;
            const d = Math.hypot(dx, dy) || 1;
            if (Math.abs(d - pulse.radius) < 28) {
              const kick = 0.65 * pulse.alpha;
              p.vx += (dx / d) * kick;
              p.vy += (dy / d) * kick;
            }
          }

          p.vx *= 0.985;
          p.vy *= 0.985;
          const speed = Math.hypot(p.vx, p.vy);
          if (speed > 2.4) {
            p.vx = (p.vx / speed) * 2.4;
            p.vy = (p.vy / speed) * 2.4;
          } else if (speed < 0.2) {
            p.vx += (seededUnit(i + 11) - 0.5) * 0.04;
            p.vy += (seededUnit(i + 29) - 0.5) * 0.04;
          }

          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 8) { p.x = 8; p.vx = Math.abs(p.vx); }
          if (p.x > width - 8) { p.x = width - 8; p.vx = -Math.abs(p.vx); }
          if (p.y < 8) { p.y = 8; p.vy = Math.abs(p.vy); }
          if (p.y > height - 8) { p.y = height - 8; p.vy = -Math.abs(p.vy); }
        }

        if (pulse.alpha > 0.01) {
          pulse.radius += 5.2;
          pulse.alpha *= 0.94;
        }
      }

      // Draw proximity mesh lines
      context.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < linkDist * linkDist) {
            const alpha = (1 - Math.sqrt(d2) / linkDist) * 0.38;
            context.strokeStyle = `rgba(163, 230, 53, ${alpha.toFixed(3)})`;
            context.beginPath();
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
            context.stroke();
          }
        }
        if (ptr.active) {
          const dx = a.x - ptr.x;
          const dy = a.y - ptr.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < pointerRange * pointerRange) {
            const alpha = (1 - Math.sqrt(d2) / pointerRange) * 0.65;
            context.strokeStyle = `rgba(183, 238, 107, ${alpha.toFixed(3)})`;
            context.beginPath();
            context.moveTo(a.x, a.y);
            context.lineTo(ptr.x, ptr.y);
            context.stroke();
          }
        }
      }

      if (pulse.alpha > 0.02) {
        context.strokeStyle = `rgba(163, 230, 53, ${(pulse.alpha * 0.7).toFixed(3)})`;
        context.lineWidth = 1.25;
        context.beginPath();
        context.arc(pulse.x, pulse.y, pulse.radius, 0, Math.PI * 2);
        context.stroke();
      }

      if (ptr.active) {
        context.strokeStyle = "rgba(163, 230, 53, 0.65)";
        context.lineWidth = 1;
        context.beginPath();
        context.arc(ptr.x, ptr.y, 10, 0, Math.PI * 2);
        context.stroke();
      }

      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i];
        context.fillStyle = p.major ? "#b7ee6b" : "#a3e635";
        context.globalAlpha = p.major ? 0.95 : 0.62;
        context.beginPath();
        context.arc(p.x, p.y, p.major ? 2.5 : 1.55, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const prevW = width;
      const prevH = height;
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (prevW > 1 && prevH > 1 && (prevW !== width || prevH !== height)) {
        const sx = width / prevW;
        const sy = height / prevH;
        nodes.forEach((p) => { p.x *= sx; p.y *= sy; });
      }
      renderFrame(false);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    redrawRef.current = () => renderFrame(false);

    const tick = () => {
      renderFrame(true);
      raf = requestAnimationFrame(tick);
    };

    if (animate) {
      raf = requestAnimationFrame(tick);
    } else {
      renderFrame(false);
    }

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      redrawRef.current = () => {};
    };
  }, [isAnimating, visible, seed]);

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top, active: true };
    if (!isAnimating) redrawRef.current();
  };
  const onPointerLeave = () => {
    pointerRef.current.active = false;
    if (!isAnimating) redrawRef.current();
  };
  const onStagePulse = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    pulseRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top, radius: 6, alpha: 0.95 };
    if (!isAnimating) {
      setMotionOverride(true);
      setRunning(true);
    }
  };
  const togglePlayback = () => {
    if (isAnimating) {
      setRunning(false);
      setMotionOverride(false);
    } else {
      setMotionOverride(true);
      setRunning(true);
    }
  };

  return <section className="playground-section" id="playground" ref={sectionRef} aria-labelledby="playground-title">
    <div className="content-wrap">
      <SectionHeading id="playground-title" number="05" label="PLAYGROUND" title="A little motion, built in canvas." description="An interactive 2D particle mesh running directly in this page."/>
      <div className="playground-layout">
        <div className="particle-stage-wrap">
          <span className="graph-corner graph-corner-tl" aria-hidden="true"/>
          <span className="graph-corner graph-corner-tr" aria-hidden="true"/>
          <span className="graph-corner graph-corner-bl" aria-hidden="true"/>
          <span className="graph-corner graph-corner-br" aria-hidden="true"/>
          <div className="graph-caption">
            <span className="graph-caption-title"><span className="status-pip" aria-hidden="true"/>FIELD STUDY / 01</span>
            <span>{isAnimating ? `${PARTICLE_COUNT} NODES · ${mode.toUpperCase()} MODE` : `${PARTICLE_COUNT} NODES · PAUSED`}</span>
          </div>
          <div className="particle-stage" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} onPointerDown={onStagePulse} aria-label="Interactive 2D particle mesh canvas. Move pointer to interact or click to pulse.">
            <svg className="particle-fallback" viewBox="0 0 600 360" aria-hidden="true">
              {fallbackGraph.edges.map((edge, index) => <line key={`e-${index}`} x1={edge.x1} y1={edge.y1} x2={edge.x2} y2={edge.y2} stroke="#a3e635" strokeWidth="0.9" opacity={edge.opacity}/>)}
              {fallbackGraph.pts.map((node, index) => <circle key={index} cx={node.x} cy={node.y} r={node.r} opacity={index % 6 === 0 ? 0.55 : 0.25}/>)}
            </svg>
            <canvas ref={canvasRef} aria-hidden="true"/>
            <span className="particle-coordinate">MOVE CURSOR · CLICK TO PULSE</span>
          </div>
        </div>
        <aside className="playground-copy">
          <span>INTERACTIVE EXPERIMENT</span>
          <h3>{profile.playground.title}</h3>
          <p>{profile.playground.description}</p>
          <div className="playground-modes" role="group" aria-label="Particle interaction mode">
            {(["attract", "repel", "orbit"] as const).map((item) => (
              <button key={item} type="button" className={mode === item ? "is-active" : ""} aria-pressed={mode === item} onClick={() => setMode(item)}>
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
          <div className="playground-controls">
            <button type="button" onClick={togglePlayback} aria-pressed={!isAnimating}><Icon name={isAnimating ? "pause" : "play"}/>{isAnimating ? "Pause" : "Play"}</button>
            <button type="button" aria-label="Reset field" onClick={() => setSeed((value) => value + 1)}>Reset field <Icon name="reset"/></button>
          </div>
          <p className="motion-note">Pauses automatically offscreen and respects reduced-motion by default (click Play or canvas to run).</p>
        </aside>
      </div>
    </div>
  </section>;
}

function MyPrincess() {
  return (
    <section className="princess-section" id="my-princess" aria-labelledby="princess-title">
      <div className="content-wrap princess-layout">
        <div className="princess-copy">
          <p className="section-kicker">
            <span className="status-pip" aria-hidden="true" /> PERSONAL <span>/</span> FAVORITE
          </p>
          <h2 id="princess-title">
            My Princess<span>.</span>
          </h2>
          <p className="princess-lead">
            Favorite person behind the screen — the quiet reason the days feel lighter.
          </p>
          <dl className="princess-meta" aria-label="Personal note details">
            <div>
              <dt>DEDICATED TO</dt>
              <dd>My Princess</dd>
            </div>
            <div>
              <dt>PLACE</dt>
              <dd>Always favorite</dd>
            </div>
          </dl>
        </div>

        <figure className="princess-frame">
          <span className="graph-corner graph-corner-tl" aria-hidden="true" />
          <span className="graph-corner graph-corner-tr" aria-hidden="true" />
          <span className="graph-corner graph-corner-bl" aria-hidden="true" />
          <span className="graph-corner graph-corner-br" aria-hidden="true" />
          <div className="princess-frame-head">
            <span>
              <span className="status-pip" aria-hidden="true" /> FRAME / 01
            </span>
            <span>MY PRINCESS</span>
          </div>
          <div className="princess-photo-wrap">
            <Image
              src="/gallery/my-princess.jpg"
              alt="My Princess"
              width={576}
              height={1024}
              sizes="(max-width: 760px) 88vw, 340px"
            />
          </div>
          <figcaption className="princess-frame-foot">
            <span>MY PRINCESS</span>
            <span className="princess-heart" aria-hidden="true">♥</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function formatChannelSub(value: string) {
  const cleaned = value.replace(/^https?:\/\/(?:www\.)?/i, "").replace(/\/+$/, "");
  if (cleaned.startsWith("instagram.com/")) return `@${cleaned.slice("instagram.com/".length)}`;
  if (cleaned.startsWith("tiktok.com/")) return cleaned.slice("tiktok.com/".length);
  return cleaned;
}

function Contact() {
  const email = profile.profile.email; const [copied, setCopied] = useState<string | null>(null);
  const social = [
    ["GitHub", profile.socialLinks.github, siGithub.path],
    ["Instagram", profile.socialLinks.instagram, siInstagram.path],
    ["Discord", profile.socialLinks.discord, siDiscord.path],
    ["TikTok", profile.socialLinks.tiktok, siTiktok.path],
    ["LinkedIn", profile.socialLinks.linkedin, "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM3.56 9h3.556v11.452H3.56zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0z"],
    ["Donate", profile.socialLinks.bagibagi, "M4 4h16v16H4V4zm2 2v12h12V6H6zm2 3h8v1.5H8V9zm0 3h8v1.5H8V12zm0 3h5v1.5H8V15z"],
  ] as const;
  const activeSocials = social.filter(([, value]) => value);
  const channelCount = (email ? 1 : 0) + activeSocials.length;
  const copyValue = async (key: string, text: string, fallbackMailto = false) => {
    try { await navigator.clipboard.writeText(text); setCopied(key); window.setTimeout(() => setCopied((current) => current === key ? null : current), 1400); }
    catch { if (fallbackMailto) window.location.href = `mailto:${text}`; }
  };
  return <section className="contact-section" id="contact" aria-labelledby="contact-title">
    <div className="contact-layout content-wrap">
      <div className="contact-heading">
        <p className="section-kicker">06 <span>/</span> CONTACT</p>
        <h2 id="contact-title">Leave a line<br/>when you’re ready.</h2>
        <p>{channelCount > 0 ? "Direct email and active channels." : "Contact details appear here when Levian adds a real way to reach him."}</p>
      </div>
      <div className="contact-panel">
        <div className="contact-panel-head">
          <span><span className="status-pip" aria-hidden="true"/>DIRECT CHANNELS</span>
          <span>{channelCount} ACTIVE</span>
        </div>
        {email && <div className="contact-email-row">
          <div className="contact-email-meta">
            <span>EMAIL</span>
            <a className="contact-email" href={`mailto:${email}`}>{email}</a>
          </div>
          <button className="copy-email" type="button" onClick={() => copyValue("email", email, true)}>{copied === "email" ? "Copied" : "Copy"}</button>
        </div>}
        {activeSocials.length > 0 && <div className="contact-social-grid">
          {activeSocials.map(([label, value, path]) => isHttpUrl(value) ? (
            <a key={label} className="contact-social" href={value} target="_blank" rel="noreferrer">
              <svg className="contact-brand-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={path}/></svg>
              <span className="contact-social-text">
                <strong>{label}</strong>
                <small>{formatChannelSub(value)}</small>
              </span>
              <span className="contact-social-end" aria-hidden="true"><Icon name="external"/></span>
            </a>
          ) : (
            <button key={label} className="contact-social" type="button" onClick={() => copyValue(label, value)}>
              <svg className="contact-brand-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={path}/></svg>
              <span className="contact-social-text">
                <strong>{label}</strong>
                <small>{copied === label ? "Copied handle" : value}</small>
              </span>
              <span className="contact-social-tag" aria-hidden="true">{copied === label ? "OK" : "COPY"}</span>
            </button>
          ))}
        </div>}
        <div className="contact-panel-foot">
          <button type="button" onClick={launchTerminal}><span aria-hidden="true">&gt;_</span> Open terminal</button>
          {profile.profile.resume && <a href={profile.profile.resume} download>Download CV <Icon name="arrow"/></a>}
          <button className="back-top" type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Back to top ↑</button>
        </div>
      </div>
    </div>
    <footer className="personal-footer content-wrap">
      <div className="footer-brand">
        <a href="#home">levian<span>.</span>dev</a>
        <span className="footer-note">Built by me, for me.</span>
      </div>
      <span className="footer-center"><span className="status-pip" aria-hidden="true"/>PERSONAL DIGITAL WORKSPACE</span>
      <div className="footer-actions">
        <button type="button" onClick={launchPalette}>COMMANDS <kbd aria-hidden="true">⌘K</kbd></button>
      </div>
    </footer>
  </section>;
}

type PaletteAction = { label: string; detail: string; run: () => void; keywords: string };
function CommandPalette() {
  const [open, setOpen] = useState(false); const [query, setQuery] = useState(""); const [active, setActive] = useState(0); const inputRef = useRef<HTMLInputElement>(null); const priorFocus = useRef<HTMLElement | null>(null);
  const actions: PaletteAction[] = useMemo(() => [
    ...navigation.map((item) => ({ label: `Go to ${item.label}`, detail: item.href, keywords: item.label, run: () => document.querySelector(item.href)?.scrollIntoView({ behavior: "smooth" }) })),
    ...profile.projects.map((project) => ({ label: `Search project: ${project.name}`, detail: project.category, keywords: `project ${project.name} ${project.category}`, run: () => { document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" }); window.dispatchEvent(new CustomEvent("portfolio:project-open", { detail: project.slug })); } })),
    { label: "Open terminal", detail: "Local profile commands", keywords: "terminal shell", run: launchTerminal },
    { label: "Toggle background music", detail: "Play or pause playlist", keywords: "music audio song play pause mr loverman december", run: toggleMusic },
    { label: "Next background track", detail: "Mr Loverman / December", keywords: "music next skip track song december neck deep", run: nextMusicTrack },
    ...(profile.socialLinks.github ? [{ label: "Open GitHub", detail: profile.socialLinks.github, keywords: "github source code", run: () => window.open(profile.socialLinks.github, "_blank", "noopener,noreferrer") }] : []),
    ...(profile.profile.resume ? [{ label: "Download CV", detail: "Resume", keywords: "resume cv", run: () => window.open(profile.profile.resume, "_blank", "noopener,noreferrer") }] : []),
    ...(profile.profile.email ? [{ label: "Contact by email", detail: profile.profile.email, keywords: "contact email", run: () => { window.location.href = `mailto:${profile.profile.email}`; } }] : []),
    { label: "Return to top", detail: "Home", keywords: "home top", run: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
  ], []);
  const filtered = actions.filter((action) => `${action.label} ${action.detail} ${action.keywords}`.toLowerCase().includes(query.toLowerCase()));
  useEffect(() => { const show = () => { setQuery(""); setActive(0); setOpen(true); }; const listener = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { const target = event.target as HTMLElement; if (target.matches("input,textarea,[contenteditable=true]") && !open) return; event.preventDefault(); if (open) setOpen(false); else show(); } }; window.addEventListener("keydown", listener); window.addEventListener("portfolio:palette-open", show); return () => { window.removeEventListener("keydown", listener); window.removeEventListener("portfolio:palette-open", show); }; }, [open]);
  useEffect(() => { if (open) { priorFocus.current = document.activeElement as HTMLElement; document.body.style.overflow = "hidden"; requestAnimationFrame(() => inputRef.current?.focus()); } else { document.body.style.overflow = ""; priorFocus.current?.focus(); } return () => { document.body.style.overflow = ""; }; }, [open]);
  if (!open) return null;
  const choose = (action: PaletteAction) => { setOpen(false); requestAnimationFrame(action.run); };
  const activeIndex = Math.min(active, Math.max(0, filtered.length - 1));
  return <div className="palette-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}><section className="command-palette" role="dialog" aria-modal="true" aria-labelledby="palette-title" onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); if (event.key === "ArrowDown") { event.preventDefault(); setActive((value) => (value + 1) % Math.max(filtered.length, 1)); } if (event.key === "ArrowUp") { event.preventDefault(); setActive((value) => (value - 1 + filtered.length) % Math.max(filtered.length, 1)); } if (event.key === "Enter" && filtered[activeIndex]) { event.preventDefault(); choose(filtered[activeIndex]); } if (event.key === "Tab") { event.preventDefault(); inputRef.current?.focus(); } }}><h2 id="palette-title" className="sr-only">Workspace command palette</h2><label htmlFor="palette-search">Find a page or action</label><input ref={inputRef} id="palette-search" role="combobox" aria-expanded={filtered.length > 0} aria-autocomplete="list" aria-controls="palette-results" aria-activedescendant={filtered.length ? `palette-option-${activeIndex}` : undefined} value={query} onChange={(event) => { setQuery(event.target.value); setActive(0); }} placeholder="Search projects and sections"/><ul id="palette-results" role="listbox" aria-label="Available actions">{filtered.map((action, index) => <li id={`palette-option-${index}`} key={action.label} role="option" aria-selected={activeIndex === index}><button type="button" tabIndex={-1} onMouseEnter={() => setActive(index)} onClick={() => choose(action)}><span>{action.label}<small>{action.detail}</small></span><kbd>↵</kbd></button></li>)}</ul><p><kbd>↑</kbd><kbd>↓</kbd> navigate <kbd>Enter</kbd> open <kbd>Esc</kbd> close</p></section></div>;
}

function SkipLink() { return <a className="skip-link" href="#main-content">Skip to content</a>; }
export function PortfolioClient() { return <><SkipLink/><PortfolioNavigation/><main id="main-content" tabIndex={-1}><Hero/><About/><Skills/><Projects/><Journey/><Playground/><MyPrincess/><Contact/></main><MusicPlayer/><Terminal showLauncher={false}/><CommandPalette/></>; }
