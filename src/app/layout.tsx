import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/inter";
import "./globals.css";
import type { Metadata } from "next";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: `${profile.profile.name} — ${profile.profile.domain}`,
  description: profile.profile.intro,
  applicationName: profile.profile.domain,
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://levian.dev"),
  openGraph: {
    title: `${profile.profile.name} — ${profile.profile.domain}`,
    description: profile.profile.intro,
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
