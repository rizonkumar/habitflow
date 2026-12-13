import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CONTAINER } from "./layout";
import { Shot } from "./shot";

const FACTS = [
  { value: "8", label: "views, one sidebar" },
  { value: "⌘K", label: "for everything" },
  { value: "4", label: "CSV exports" },
  { value: "2", label: "themes, both designed" },
];

/** The last two weeks as ticks: the gap on day 9 is the point. */
const RECENT = [2, 3, 1, 4, 3, 2, 3, 0, 2, 3, 4, 3, 4, 4];
const LEVEL = ["bg-tick-0", "bg-tick-1", "bg-tick-2", "bg-tick-3", "bg-tick-4"];

export const Hero = () => (
  <section aria-labelledby="hero-title" className="overflow-x-clip border-b border-border">
    <div className={`${CONTAINER} pt-14 sm:pt-20 lg:pt-24`}>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-16">
        <div>
          <div className="flex items-center gap-3" aria-hidden>
            <span className="flex gap-[3px]">
              {RECENT.map((level, index) => (
                <span
                  key={index}
                  className={`size-[9px] rounded-[2px] ${LEVEL[level]} animate-in`}
                  style={{ animationDelay: `${index * 35}ms`, animationFillMode: "both" }}
                />
              ))}
            </span>
            <span className="font-mono text-xs text-fg-subtle">day 14</span>
          </div>
          <h1
            id="hero-title"
            className="mt-6 text-[42px] leading-[44px] font-semibold tracking-[-0.045em] text-balance sm:text-[60px] sm:leading-[60px] xl:text-[72px] xl:leading-[70px]"
          >
            Every day is a square. Fill&nbsp;yours.
          </h1>
        </div>
        <div className="grid gap-7 lg:pb-2">
          <p className="text-base leading-7 text-pretty text-fg-muted sm:text-lg sm:leading-8">
            HabitFlow keeps your tasks, project boards, habits, focus sessions and health logs in one quiet workspace,
            and turns each day you show up into a square on your year.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="accent" size="lg">
              <Link href="/signup">Start free</Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/login">Try the demo workspace</Link>
            </Button>
          </div>
        </div>
      </div>
      <dl className="mt-10 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-fg-muted sm:mt-12">
        {FACTS.map((fact) => (
          <div key={fact.label} className="flex items-baseline gap-1.5">
            <dt className="order-2">{fact.label}</dt>
            <dd className="order-1 text-fg tabular-nums">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <div className="relative mt-10 sm:mt-14">
        <Shot
          name="dashboard"
          path="/dashboard"
          priority
          alt="The HabitFlow home view: a day streak, tasks due today, habits to check in, a year of activity as squares and this week's focus time"
          className="-mb-px rounded-b-none border-b-0 shadow-none sm:-mx-4 lg:-mx-8"
        />
      </div>
    </div>
  </section>
);
