import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/states/status-page";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <StatusPage
      code="404"
      title="This page isn't on the grid."
      description="The link may be old, or the page was moved. Everything you made is still where you left it."
      actions={
        <>
          <Button asChild variant="primary">
            <Link href="/dashboard">Go to Home</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/">Homepage</Link>
          </Button>
        </>
      }
    />
  );
}
