import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { env } from "@/lib/env";
import { CONTAINER } from "./layout";

export const CloseCta = () => (
  <section aria-labelledby="close-title" className="border-b border-border py-24 sm:py-32">
    <div className={`${CONTAINER} grid justify-items-start gap-8 sm:justify-items-center sm:text-center`}>
      <h2
        id="close-title"
        className="max-w-2xl text-[32px] leading-[38px] font-semibold tracking-[-0.04em] text-balance sm:text-[52px] sm:leading-[54px]"
      >
        Start with today&apos;s square.
      </h2>
      <p className="max-w-lg text-base leading-7 text-fg-muted sm:text-lg sm:leading-8">
        One task, one habit, one glass of water. That&apos;s a day. Come back tomorrow for the next one.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="accent" size="lg">
          <Link href="/signup">Create your workspace</Link>
        </Button>
        <Button asChild variant="secondary" size="lg">
          <Link href="/login">Sign in</Link>
        </Button>
      </div>
    </div>
  </section>
);

export const SiteFooter = () => (
  <footer className="py-10">
    <div className={`${CONTAINER} flex flex-wrap items-center justify-between gap-6 text-sm text-fg-muted`}>
      <Logo size={20} />
      <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
        <Link href="/login" className="rounded-sm hover:text-fg">
          Sign in
        </Link>
        <Link href="/signup" className="rounded-sm hover:text-fg">
          Create account
        </Link>
        <a href={env.repoUrl} target="_blank" rel="noreferrer" className="rounded-sm hover:text-fg">
          Source on GitHub
        </a>
      </nav>
      <p className="w-full font-mono text-2xs text-fg-subtle sm:w-auto">© {new Date().getFullYear()} HabitFlow</p>
    </div>
  </footer>
);
