"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { profile } from "@/data/profile";

type TerminalRow = { label: string; value: string; href?: string };
type Line = { id: number; kind: "input" | "output" | "error"; text?: string; rows?: TerminalRow[] };
type CommandResult = { text?: string; rows?: TerminalRow[]; close: boolean; clear: boolean; error: boolean };
const COMMANDS = ["help", "whoami", "about", "skills", "projects", "experience", "education", "certifications", "socials", "contact", "resume", "github", "history", "clear", "ls", "cat", "theme", "exit"] as const;
const FILES = ["about.txt", "skills.txt", "projects.txt", "experience.txt", "education.txt", "certifications.txt", "socials.txt", "resume.txt"] as const;

function formatUrlDisplay(value: string) {
  return value.replace(/^https?:\/\/(?:www\.)?/i, "").replace(/\/+$/, "");
}

function isHttpUrl(value: string) {
  return /^https?:\/\//i.test(value);
}

function details(name: string): { text?: string; rows?: TerminalRow[] } {
  const { profile: person, skills, projects, experience, education, certifications, achievements, socialLinks } = profile;
  switch (name) {
    case "help": return { text: `Commands: ${COMMANDS.join("  ")}\nUse ↑ / ↓ for history. Tab completes commands. Try: cat about.txt` };
    case "whoami": return { text: `${person.name} · ${person.domain}\nBuilt by me, for me.` };
    case "about": return { text: [person.intro, person.biography, person.background].filter(Boolean).join("\n\n") };
    case "skills": {
      if (!skills.length) return { text: "No technologies configured yet." };
      const categories = [...new Set(skills.map((skill) => skill.category))];
      return {
        rows: categories.map((category) => ({
          label: category,
          value: skills.filter((skill) => skill.category === category).map((skill) => skill.name).join(" · "),
        })),
      };
    }
    case "projects": return { text: projects.map((project) => `${project.name}${project.status ? ` · ${project.status}` : ""}\n${project.summary}`).join("\n\n") || "No projects configured yet." };
    case "experience": return { text: experience.map((item) => `${item.role} · ${item.organization} · ${item.dates}\n${item.summary}`).join("\n\n") || "No work experience configured." };
    case "education": return { text: education.map((item) => `${item.qualification} · ${item.institution} · ${item.dates}`).join("\n") || "No education configured." };
    case "certifications": return { text: [...certifications.map((item) => `${item.name} · ${item.issuer}${item.date ? ` · ${item.date}` : ""}`), ...achievements.map((item) => `${item.name}${item.organization ? ` · ${item.organization}` : ""}`)].join("\n") || "No certifications or milestones configured." };
    case "socials": {
      const entries = Object.entries(socialLinks).filter(([, value]) => value);
      if (!entries.length) return { text: "No social links configured." };
      return {
        rows: entries.map(([key, value]) => ({
          label: key === "bagibagi" ? "donate" : key,
          value: isHttpUrl(value) ? formatUrlDisplay(value) : value,
          href: isHttpUrl(value) ? value : undefined,
        })),
      };
    }
    case "contact": {
      const rows: TerminalRow[] = [
        ...(person.email ? [{ label: "email", value: person.email, href: `mailto:${person.email}` }] : []),
        ...Object.entries(socialLinks)
          .filter(([, value]) => value)
          .map(([key, value]) => ({
            label: key === "bagibagi" ? "donate" : key,
            value: isHttpUrl(value) ? formatUrlDisplay(value) : value,
            href: isHttpUrl(value) ? value : undefined,
          })),
      ];
      return rows.length ? { rows } : { text: "No contact details configured." };
    }
    case "resume": return { text: person.resume || "No CV configured." };
    case "github": return { text: socialLinks.github || "No GitHub account configured." };
    case "theme": return { text: "The workspace uses its configured dark palette." };
    default: return { text: "" };
  }
}

function runCommand(input: string, history: string[]): CommandResult {
  const [raw, ...args] = input.trim().split(/\s+/); const command = (raw ?? "").toLowerCase();
  if (!command) return { text: "", close: false, clear: false, error: false };
  if (command === "exit") return { text: "Terminal closed.", close: true, clear: false, error: false };
  if (command === "clear") return { text: "", close: false, clear: true, error: false };
  if (command === "history") return { text: history.map((item, index) => `${String(index + 1).padStart(2, " ")}  ${item}`).join("\n") || "No previous commands.", close: false, clear: false, error: false };
  if (command === "ls") return { text: FILES.join("    "), close: false, clear: false, error: false };
  if (command === "cat") { const file = args[0]?.toLowerCase(); if (!file || !FILES.includes(file as (typeof FILES)[number])) return { text: `File not found. Available: ${FILES.join(", ")}`, close: false, clear: false, error: true }; const key = file.replace(/\.txt$/, ""); return { ...details(key), close: false, clear: false, error: false }; }
  if ((COMMANDS as readonly string[]).includes(command)) return { ...details(command), close: false, clear: false, error: false };
  return { text: `Command not found: ${command}. Type help for the allowlisted commands.`, close: false, clear: false, error: true };
}

export function Terminal({ showLauncher = true }: { showLauncher?: boolean }) {
  const [open, setOpen] = useState(false); const [value, setValue] = useState(""); const [history, setHistory] = useState<string[]>([]); const [historyIndex, setHistoryIndex] = useState(-1); const [suggestionIndex, setSuggestionIndex] = useState(0);
  const [lines, setLines] = useState<Line[]>([{ id: 0, kind: "output", text: `${profile.profile.domain} · local profile terminal.\nType help to list commands.` }]);
  const inputRef = useRef<HTMLInputElement>(null); const outputRef = useRef<HTMLDivElement>(null); const priorFocus = useRef<HTMLElement | null>(null); const idRef = useRef(1);
  const suggestions = useMemo(() => value.trim() ? COMMANDS.filter((command) => command.startsWith(value.toLowerCase()) && command !== value.toLowerCase()).slice(0, 5) : [], [value]);
  useEffect(() => { const openEvent = () => setOpen(true); const keydown = (event: globalThis.KeyboardEvent) => { if (event.key === "`" && !event.repeat) { const target = event.target as HTMLElement; if (!target.matches("input,textarea,select,[contenteditable=true]")) { event.preventDefault(); setOpen((state) => !state); } } if (event.key === "Escape") setOpen(false); }; window.addEventListener("portfolio:terminal-open", openEvent); window.addEventListener("keydown", keydown); return () => { window.removeEventListener("portfolio:terminal-open", openEvent); window.removeEventListener("keydown", keydown); }; }, []);
  useEffect(() => { if (open) { priorFocus.current = document.activeElement as HTMLElement; document.body.style.overflow = "hidden"; requestAnimationFrame(() => inputRef.current?.focus()); } else { document.body.style.overflow = ""; priorFocus.current?.focus(); } return () => { document.body.style.overflow = ""; }; }, [open]);
  useEffect(() => { if (open && outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight; }, [lines, open]);
  function submit(event?: FormEvent) { event?.preventDefault(); const command = value.trim(); if (!command) return; const result = runCommand(command, history); if (result.clear) setLines([]); else setLines((current) => [...current, { id: idRef.current++, kind: "input", text: command }, ...(result.rows?.length ? [{ id: idRef.current++, kind: "output" as const, rows: result.rows }] : result.text ? [{ id: idRef.current++, kind: result.error ? "error" as const : "output" as const, text: result.text }] : [])]); setHistory((current) => [...current, command]); setHistoryIndex(-1); setValue(""); if (result.close) setOpen(false); }
  function onInputKey(event: KeyboardEvent<HTMLInputElement>) { if (event.key === "ArrowUp" && suggestions.length) { event.preventDefault(); setSuggestionIndex((index) => (index - 1 + suggestions.length) % suggestions.length); } else if (event.key === "ArrowDown" && suggestions.length) { event.preventDefault(); setSuggestionIndex((index) => (index + 1) % suggestions.length); } else if (event.key === "ArrowUp") { event.preventDefault(); const next = historyIndex < 0 ? history.length - 1 : Math.max(0, historyIndex - 1); setHistoryIndex(next); setValue(history[next] ?? ""); } else if (event.key === "ArrowDown") { event.preventDefault(); const next = historyIndex + 1; if (next >= history.length) { setHistoryIndex(-1); setValue(""); } else { setHistoryIndex(next); setValue(history[next] ?? ""); } } else if (event.key === "Enter" && suggestions.length) { event.preventDefault(); setValue(`${suggestions[suggestionIndex]} `); } else if (event.key === "Tab") { event.preventDefault(); if (suggestions.length === 1) { setValue(`${suggestions[0]} `); } else if (suggestions.length > 1) { setLines((current) => [...current, { id: idRef.current++, kind: "output", text: suggestions.join("   ") }]); } } }
  return <>{showLauncher && <button className="terminal-launch" type="button" onClick={() => setOpen(true)} aria-haspopup="dialog"><span aria-hidden="true">&gt;_</span> Open terminal</button>}{open && <div className="terminal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}><section className="terminal-window" role="dialog" aria-modal="true" aria-labelledby="terminal-title" aria-describedby="terminal-description" onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); if (event.key === "Tab") { const nodes = event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled])'); const first = nodes[0], last = nodes[nodes.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); } } }}><header className="terminal-titlebar"><div><span className="terminal-led" aria-hidden="true"/><h2 id="terminal-title">{profile.profile.domain} <span>@ local-shell</span></h2></div><button type="button" className="terminal-close" onClick={() => setOpen(false)} >Close</button></header><p className="sr-only" id="terminal-description">Local command prompt. Only predefined profile commands are available.</p><div className="terminal-output" ref={outputRef} aria-live="polite" aria-relevant="additions text">{lines.map((line) => line.rows ? <dl className="terminal-table" key={line.id}>{line.rows.map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.href ? <a href={row.href} target={row.href.startsWith("http") ? "_blank" : undefined} rel={row.href.startsWith("http") ? "noreferrer" : undefined}>{row.value}</a> : row.value}</dd></div>)}</dl> : <pre className={`terminal-line terminal-line-${line.kind}`} key={line.id}>{line.kind === "input" && <span aria-hidden="true">$ </span>}{line.text}</pre>)}<form className="terminal-form" onSubmit={submit}><label className="terminal-prompt" htmlFor="terminal-command">$</label><input id="terminal-command" ref={inputRef} role="combobox" aria-expanded={suggestions.length > 0} aria-autocomplete="list" aria-controls="terminal-suggestions" aria-activedescendant={suggestions.length ? `terminal-suggestion-${suggestions[suggestionIndex]}` : undefined} autoComplete="off" autoCapitalize="none" spellCheck={false} value={value} onChange={(event) => { setValue(event.target.value); setSuggestionIndex(0); }} onKeyDown={onInputKey} aria-label="Enter a predefined command"/><button type="submit">Run</button></form><ul id="terminal-suggestions" className="terminal-suggestions" role="listbox" aria-label="Command suggestions" hidden={!suggestions.length}>{suggestions.map((command, index) => <li id={`terminal-suggestion-${command}`} role="option" aria-selected={suggestionIndex === index} key={command}>{command}</li>)}</ul></div><footer className="terminal-quick"><span>QUICK COMMANDS</span>{["help", "whoami", "projects", "skills", "contact"].map((command) => <button type="button" key={command} onClick={() => { setValue(command); requestAnimationFrame(() => inputRef.current?.form?.requestSubmit()); }}>{command}</button>)}<span className="terminal-hints">↑↓ history · Tab complete · Esc close</span></footer></section></div>}</>;
}
