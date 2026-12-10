export type ProfileProject = {
  slug: string;
  name: string;
  category: string;
  status?: string;
  year?: string;
  summary: string;
  screenshot?: string;
  repository?: string;
  demo?: string;
  technologies: string[];
  overview?: string;
  problem?: string;
  contribution?: string;
  process?: string;
  architecture?: string;
  challenges?: string;
  results?: string;
  future?: string;
  screenshots?: string[];
};

export type PersonalProfile = {
  profile: {
    name: string;
    domain: string;
    title: string;
    photo: string;
    intro: string;
    biography: string;
    background: string;
    currentFocus: string;
    goals: string[];
    location: string;
    availability: string;
    resume: string;
    email: string;
  };
  socialLinks: {
    github: string;
    linkedin: string;
    instagram: string;
    discord: string;
    tiktok: string;
    bagibagi: string;
  };
  skills: Array<{ name: string; category: string; description?: string; usage?: string; icon?: string }>;
  projects: ProfileProject[];
  experience: Array<{ organization: string; role: string; dates: string; location?: string; summary: string; technologies: string[] }>;
  education: Array<{ institution: string; qualification: string; dates: string; location?: string; details?: string }>;
  certifications: Array<{ name: string; issuer: string; date?: string; url?: string }>;
  achievements: Array<{ name: string; organization?: string; date?: string; description?: string }>;
  interests: string[];
  setup: { computer: string; hardware: string[]; operatingSystem: string; software: string[]; environment: string[]; hobbies: string[] };
  playground: { enabled: boolean; title: string; description: string };
  workflow: { label: string; stages: Array<{ title: string; description?: string }> };
};

/**
 * Verified production content only. Add personal details here; empty fields and
 * collections are deliberately hidden from the public interface.
 */
export const profile: PersonalProfile = {
  profile: {
    name: "Levian",
    domain: "levian.dev",
    title: "",
    photo: "",
    intro: "A personal digital workspace for projects, ideas, and things in progress.",
    biography: "",
    background: "",
    currentFocus: "",
    goals: [],
    location: "",
    availability: "",
    resume: "",
    email: "mdesta416@gmail.com",
  },
  socialLinks: {
    github: "",
    linkedin: "",
    instagram: "https://www.instagram.com/mhmmddsta.__/",
    discord: "imshyt",
    tiktok: "https://www.tiktok.com/@idkhwboy",
    bagibagi: "https://bagibagi.co/leviann",
  },
  skills: [
    { name: "JavaScript", category: "Languages", description: "Dynamic scripting for browser interfaces and application logic." },
    { name: "TypeScript", category: "Languages", description: "Typed JavaScript for structured front-end and full-stack code." },
    { name: "Python", category: "Languages", description: "General-purpose scripting, automation, and tooling." },
    { name: "Luau", category: "Languages", description: "Typed Lua dialect used for Roblox gameplay systems and server/client logic." },
    { name: "PHP", category: "Languages", description: "Server-side web scripting and backend endpoints." },
    { name: "SQL", category: "Languages", description: "Relational data modeling and structured database queries." },
    { name: "HTML", category: "Web & Runtime", description: "Semantic document structure and accessible page markup." },
    { name: "CSS", category: "Web & Runtime", description: "Responsive layout, typography, and dark-mode styling." },
    { name: "Node.js", category: "Web & Runtime", description: "JavaScript runtime for backend services, CLI tools, and build workflows." },
  ],
  projects: [
    {
      slug: "fishing-village",
      name: "Fishing Village",
      category: "Game development",
      status: "In development",
      screenshot: "/projects/fishing-village.jpg",
      summary: "A Roblox fishing tycoon concept with fishing, rod crafting, NPC trading, player-owned plots, inventory, and progression.",
      overview: "Fishing Village is a Roblox fishing tycoon described in the existing project brief. The listed systems represent confirmed project scope, not verified implementation. No personal contribution, repository, technical architecture, or release date were supplied.",
      technologies: [],
    },
  ],
  experience: [],
  education: [],
  certifications: [],
  achievements: [],
  interests: [],
  setup: { computer: "", hardware: [], operatingSystem: "", software: [], environment: [], hobbies: [] },
  playground: { enabled: true, title: "Particle field", description: "Move your cursor across the canvas to attract, repel, or orbit nearby nodes. Click anywhere inside the stage to send a ripple through the mesh." },
  workflow: { label: "Development workflow", stages: [] },
};

export const profileConfigured = Boolean(profile.profile.name.trim());

export const navigation = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Journey", href: "#journey" },
  { label: "Playground", href: "#playground" },
  { label: "Contact", href: "#contact" },
] as const;
