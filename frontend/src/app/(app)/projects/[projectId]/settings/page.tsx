import type { Metadata } from "next";
import { ProjectSettingsView } from "@/features/projects/project-settings-view";

export const metadata: Metadata = { title: "Project settings" };

export default async function ProjectSettingsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return <ProjectSettingsView projectId={projectId} />;
}
