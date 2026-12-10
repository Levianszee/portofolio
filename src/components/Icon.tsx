import type { SVGProps } from "react";

type IconName = "arrow" | "external" | "pause" | "play" | "fish" | "menu" | "close" | "github" | "reset" | "volume" | "volumeMuted" | "music" | "minimize" | "chevronDown" | "skipPrev" | "skipNext";

const paths: Record<IconName, React.ReactNode> = {
  arrow: <path d="M4.5 12h14m-5.5-5.5L18.5 12 13 17.5" />,
  external: <><path d="M14 4h6v6" /><path d="M20 4 11 13" /><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" /></>,
  pause: <><path d="M9 5v14" /><path d="M15 5v14" /></>,
  play: <path d="m8 5 11 7-11 7z" />,
  fish: <><path d="M3 12c2.5-3.5 5.7-5 9-5 2.1 0 4 .7 5.7 2L21 7l-1 5 1 5-3.3-2c-1.7 1.3-3.6 2-5.7 2-3.3 0-6.5-1.5-9-5Z" /><circle cx="14" cy="10.5" r=".8" /></>,
  menu: <><path d="M4 8h16" /><path d="M4 16h16" /></>,
  close: <><path d="m6 6 12 12" /><path d="M18 6 6 18" /></>,
  github: <><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.2-1.5 6.2-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6S17.6 1.2 15 3a13 13 0 0 0-7 0C5.4 1.2 4.2 1.5 4.2 1.5a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.2 6.4 6.2 6.7A3.4 3.4 0 0 0 8 18.1V22" /></>,
  reset: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></>,
  volume: <><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9 9 0 0 1 0 14"/></>,
  volumeMuted: <><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/></>,
  music: <><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></>,
  minimize: <path d="M5 12h14" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  skipPrev: <><path d="M19 20 9 12l10-8v16Z"/><path d="M5 19V5"/></>,
  skipNext: <><path d="m5 4 10 8-10 8V4Z"/><path d="M19 5v14"/></>,
};

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
      {paths[name]}
    </svg>
  );
}
