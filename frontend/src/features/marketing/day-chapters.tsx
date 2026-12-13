import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CONTAINER } from "./layout";
import { Shot, type ShotName } from "./shot";

type Chapter = {
  id: string;
  time: string;
  stage: string;
  title: string;
  lead: string;
  shot: { name: ShotName; path: string; alt: string };
  points: { title: string; detail: string }[];
};

const CHAPTERS: Chapter[] = [
  {
    id: "plan",
    time: "08:30",
    stage: "Plan",
    title: "Today, sorted before the coffee is done.",
    lead: "Tasks group themselves by when they're due, so the first screen of the day is already the plan.",
    shot: {
      name: "todos",
      path: "/todos",
      alt: "The task list grouped into overdue, today, tomorrow and this week, with priorities, tags and due dates",
    },
    points: [
      { title: "Grouped by when", detail: "Overdue, today, tomorrow, this week. Nothing to sort by hand." },
      { title: "Repeats on its own", detail: "Finish a weekly review and next week's is already waiting." },
      { title: "A calendar too", detail: "The same tasks on a month grid, for planning further out." },
    ],
  },
  {
    id: "build",
    time: "10:00",
    stage: "Build",
    title: "A board the whole team reads at a glance.",
    lead: "Each project gets a board with its own columns, roles and keys. Drag a card to Done and it's done everywhere.",
    shot: {
      name: "board",
      path: "/projects/web",
      alt: "A project board with Backlog, In progress, In review and Done columns, cards showing keys, priorities and assignees",
    },
    points: [
      { title: "Admins, editors, viewers", detail: "Invite by email and decide who can move what." },
      { title: "Columns you own", detail: "Rename, add or mark any column as the done one." },
      { title: "Mine, unassigned, all", detail: "One click to see only the cards waiting on you." },
    ],
  },
  {
    id: "focus",
    time: "14:00",
    stage: "Focus",
    title: "One task, twenty-five minutes, no other tabs.",
    lead: "Pick a task and start the timer. The session is logged when it ends, even if you closed the tab halfway.",
    shot: {
      name: "focus",
      path: "/focus",
      alt: "The focus timer counting down a session for a chosen task, with today's sessions and the week's focus minutes",
    },
    points: [
      { title: "Survives a reload", detail: "The timer keeps real time, not a count of ticks." },
      { title: "Logged for you", detail: "Every session lands in the week chart and the CSV export." },
      { title: "Your lengths", detail: "Set focus and break minutes once in Settings." },
    ],
  },
  {
    id: "check-in",
    time: "21:30",
    stage: "Check in",
    title: "Tick the day off, then close the laptop.",
    lead: "Check in habits, log water, sleep, a workout or a meal. Any of them counts toward the streak.",
    shot: {
      name: "habits",
      path: "/habits",
      alt: "Habits with this week's check-ins, current streaks, thirty-day rates and a year of history per habit",
    },
    points: [
      { title: "Daily or n a week", detail: "Gym three times a week is a streak too." },
      { title: "Health in one place", detail: "Water against a goal, sleep from bedtime to wake, meals and workouts." },
      { title: "Your data, as CSV", detail: "Export tasks, habits, focus or health whenever you want." },
    ],
  },
];

const Points = ({ points }: { points: Chapter["points"] }) => (
  <ul className="grid gap-6 sm:grid-cols-3 sm:gap-8">
    {points.map((point) => (
      <li key={point.title} className="grid content-start gap-1.5 border-t border-border pt-4">
        <span className="text-sm font-medium">{point.title}</span>
        <span className="text-sm text-pretty text-fg-muted">{point.detail}</span>
      </li>
    ))}
  </ul>
);

const ChapterBlock = ({ chapter, index, children }: { chapter: Chapter; index: number; children?: ReactNode }) => (
  <section
    id={chapter.id}
    aria-labelledby={`${chapter.id}-title`}
    className="scroll-mt-16 border-b border-border py-20 sm:py-28"
  >
    <div className={CONTAINER}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
        <div className="flex items-baseline gap-3 lg:flex-col lg:gap-1">
          <span className="font-mono text-[28px] leading-none font-medium tracking-tight text-fg tabular-nums sm:text-[40px]">
            {chapter.time}
          </span>
          <span className="font-mono text-xs text-fg-subtle">
            {String(index + 1).padStart(2, "0")} / {chapter.stage}
          </span>
        </div>
        <div className="grid max-w-2xl gap-4">
          <h2
            id={`${chapter.id}-title`}
            className="text-[28px] leading-[34px] font-semibold tracking-[-0.03em] text-balance sm:text-[40px] sm:leading-[44px]"
          >
            {chapter.title}
          </h2>
          <p className="text-base leading-7 text-pretty text-fg-muted sm:text-lg sm:leading-8">{chapter.lead}</p>
        </div>
      </div>
      <div className={cn("mt-12 sm:mt-16")}>
        <Shot {...chapter.shot} />
      </div>
      <div className="mt-10">
        <Points points={chapter.points} />
      </div>
      {children}
    </div>
  </section>
);

/** The product, told as one day: plan, build, focus, check in. */
export const DayChapters = () => (
  <div id="day" className="scroll-mt-16">
    {CHAPTERS.map((chapter, index) => (
      <ChapterBlock key={chapter.id} chapter={chapter} index={index} />
    ))}
  </div>
);
