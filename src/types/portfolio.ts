export interface Project {
  slug: string;
  number: string;
  title: string;
  category: string;
  status: string;
  year: string;
  description: string;
  kind: "featured" | "study";
}

export interface JournalEntry {
  slug: string;
  title: string;
  topic: string;
  body: string[];
  date?: string;
}
