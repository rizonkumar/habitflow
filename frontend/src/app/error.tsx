"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StatusPage } from "@/components/states/status-page";

export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      code={error.digest ? `500 · ${error.digest}` : "500"}
      title="Something broke on this page."
      description="It's on our side, not yours. Try again, and if it keeps happening, reload the app."
      actions={
        <>
          <Button variant="primary" icon="refresh" onClick={reset}>
            Try again
          </Button>
          <Button asChild variant="secondary">
            <Link href="/dashboard">Go to Home</Link>
          </Button>
        </>
      }
    />
  );
}
