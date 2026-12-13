import type { Metadata } from "next";
import { Suspense } from "react";
import { HabitsView } from "@/features/habits/habits-view";

export const metadata: Metadata = { title: "Habits" };

export default function HabitsPage() {
  return (
    <Suspense>
      <HabitsView />
    </Suspense>
  );
}
