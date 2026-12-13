import type { Metadata } from "next";
import { Suspense } from "react";
import { TodosView } from "@/features/todos/todos-view";

export const metadata: Metadata = { title: "My tasks" };

export default function TodosPage() {
  return (
    <Suspense>
      <TodosView />
    </Suspense>
  );
}
