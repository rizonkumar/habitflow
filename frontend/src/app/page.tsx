import type { Metadata } from "next";
import { DayChapters } from "@/features/marketing/day-chapters";
import { Faq } from "@/features/marketing/faq";
import { Hero } from "@/features/marketing/hero";
import { Keyboard } from "@/features/marketing/keyboard";
import { CloseCta, SiteFooter } from "@/features/marketing/closing";
import { SiteHeader } from "@/features/marketing/site-header";
import { YearGrid } from "@/features/marketing/year-grid";

export const metadata: Metadata = {
  title: { absolute: "HabitFlow: tasks, habits and focus in one place" },
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col bg-bg text-fg">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-surface px-3 py-2 text-sm focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Hero />
        <DayChapters />
        <YearGrid />
        <Keyboard />
        <Faq />
        <CloseCta />
      </main>
      <SiteFooter />
    </div>
  );
}
