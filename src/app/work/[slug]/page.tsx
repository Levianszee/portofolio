import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { profile } from "@/data/profile";

export function generateStaticParams() { return profile.projects.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = profile.projects.find((item) => item.slug === slug);
  return project ? { title: `${project.name} — levian.dev`, description: project.summary } : { title: "Project not found — levian.dev" };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = profile.projects.find((item) => item.slug === slug);
  if (!project) notFound();
  const sections = [["Overview", project.overview || project.summary], ["Problem statement", project.problem], ["My contribution", project.contribution], ["Development process", project.process], ["Technical architecture", project.architecture], ["Challenges", project.challenges], ["Results", project.results], ["Future improvements", project.future]] as const;
  return <main className="case-page content-wrap" id="main-content" tabIndex={-1}><Link href="/#projects" className="case-return">← Back to projects</Link><p className="mono case-overline">PROJECT / {project.category.toUpperCase()}</p><h1>{project.name}<span>.</span></h1><p className="case-description">{project.summary}</p>{project.status && <p className="case-status">STATUS / {project.status}{project.year ? ` · ${project.year}` : ""}</p>}
    {project.screenshot ? <figure className="case-image"><Image src={project.screenshot} alt={`${project.name} screenshot`} width={1400} height={850}/><figcaption>Project screenshot supplied by the portfolio owner.</figcaption></figure> : <figure className="case-no-image"><span className="mono">PROJECT IMAGE / NOT SUPPLIED</span><figcaption>No screenshots or gameplay media were supplied for this project.</figcaption></figure>}
    <div className="case-layout"><nav className="case-index" aria-label="Project details"><span className="mono">ON THIS PAGE</span>{sections.filter(([, text]) => text).map(([title]) => <a key={title} href={`#${title.toLowerCase().replaceAll(" ", "-")}`}>{title}</a>)}</nav><article>{sections.filter(([, text]) => text).map(([title, text]) => <section id={title.toLowerCase().replaceAll(" ", "-")} key={title}><h2>{title}</h2><p>{text}</p></section>)}{project.technologies.length > 0 && <section><h2>Technologies</h2><ul>{project.technologies.map((item) => <li key={item}>{item}</li>)}</ul></section>}<div className="case-links">{project.repository && <a href={project.repository} target="_blank" rel="noreferrer">Repository <Icon name="external"/></a>}{project.demo && <a href={project.demo} target="_blank" rel="noreferrer">Live demo <Icon name="external"/></a>}</div></article></div></main>;
}
