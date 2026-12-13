import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { env } from "@/lib/env";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });

const description = "Tasks, habits, focus sessions and health logs in one calm, keyboard-first workspace.";

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: "HabitFlow: tasks, habits and focus in one place", template: "%s · HabitFlow" },
  description,
  applicationName: "HabitFlow",
  openGraph: { type: "website", siteName: "HabitFlow", title: "HabitFlow", description },
  twitter: { card: "summary_large_image", title: "HabitFlow", description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9fafb" },
    { media: "(prefers-color-scheme: dark)", color: "#141518" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
