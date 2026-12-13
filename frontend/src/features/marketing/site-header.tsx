import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { env } from "@/lib/env";
import { CONTAINER } from "./layout";

const LINKS = [
  { href: "#day", label: "Product" },
  { href: "#keyboard", label: "Keyboard" },
  { href: "#faq", label: "Questions" },
];

export const SiteHeader = () => (
  <header className="sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur-md">
    <div className={`${CONTAINER} flex h-14 items-center gap-6`}>
      <Link href="/" aria-label="HabitFlow home" className="rounded-sm">
        <Logo />
      </Link>
      <nav aria-label="Sections" className="hidden items-center gap-5 text-sm text-fg-muted md:flex">
        {LINKS.map((link) => (
          <a key={link.href} href={link.href} className="rounded-sm transition-colors hover:text-fg">
            {link.label}
          </a>
        ))}
        <a
          href={env.repoUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-sm transition-colors hover:text-fg"
        >
          GitHub <Icon name="external" size={12} />
        </a>
      </nav>
      <div className="ml-auto flex items-center gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/login">Sign in</Link>
        </Button>
        <Button asChild variant="primary" size="sm">
          <Link href="/signup">Start free</Link>
        </Button>
      </div>
    </div>
  </header>
);
