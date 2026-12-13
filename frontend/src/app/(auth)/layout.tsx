import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { AuthAside } from "@/features/auth/auth-aside";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-6 py-6 sm:px-10">
        <Link href="/" aria-label="HabitFlow home" className="self-start">
          <Logo />
        </Link>
        <main className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[360px]">{children}</div>
        </main>
        <p className="text-xs text-fg-subtle">Your data stays yours. Export everything as CSV whenever you like.</p>
      </div>
      <AuthAside />
    </div>
  );
}
