import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/inter";
import "./globals.css";
import type { Metadata } from "next";
import { profile } from "@/data/profile";

const siteTitle = profile.profile.domain;

export const metadata: Metadata = {
  title: {
    default: siteTitle,
    template: `%s · ${siteTitle}`,
  },
  description: profile.profile.intro,
  applicationName: siteTitle,
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.leviann.cv"),
  openGraph: {
    title: siteTitle,
    description: profile.profile.intro,
    siteName: siteTitle,
    type: "website",
    images: [
      {
        url: "/og-sasuke.png",
        width: 1200,
        height: 630,
        alt: `${siteTitle} — Uchiha Sasuke 3D stage`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: profile.profile.intro,
    images: ["/og-sasuke.png"],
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
