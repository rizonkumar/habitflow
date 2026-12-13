import type { Metadata } from "next";
import { Suspense } from "react";
import { HealthView } from "@/features/health/health-view";

export const metadata: Metadata = { title: "Health" };

export default function HealthPage() {
  return (
    <Suspense>
      <HealthView />
    </Suspense>
  );
}
