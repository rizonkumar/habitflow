import { CONTAINER } from "./layout";

const WEEKS = 53;
const LEVEL = ["bg-tick-0", "bg-tick-1", "bg-tick-2", "bg-tick-3", "bg-tick-4"];

/**
 * A believable year, generated the same way on every render: busier on
 * weekdays, a slow January, a two-week holiday in August, and a long
 * unbroken run at the end.
 */
const year = (() => {
  let seed = 7;
  const random = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  return Array.from({ length: WEEKS * 7 }, (_, index) => {
    const week = Math.floor(index / 7);
    const weekday = index % 7;
    if (week >= 31 && week <= 32) return random() < 0.15 ? 1 : 0;
    const base = week < 5 ? 0.45 : week > 42 ? 0.97 : 0.78;
    const active = random() < (weekday >= 5 ? base - 0.15 : base);
    if (!active) return 0;
    const intensity = random() + (weekday < 5 ? 0.25 : 0) + (week > 42 ? 0.2 : 0);
    return Math.min(4, Math.max(1, Math.ceil(intensity * 3)));
  });
})();

const activeDays = year.filter(Boolean).length;
const longestRun = year.reduce(
  ([best, run], level) => (level ? [Math.max(best, run + 1), run + 1] : [best, 0]),
  [0, 0],
)[0];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const YearGrid = () => (
  <section aria-labelledby="year-title" className="overflow-hidden border-b border-border bg-surface py-20 sm:py-28">
    <div className={CONTAINER}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
        <p className="font-mono text-xs text-fg-subtle">A year in squares</p>
        <div className="grid max-w-2xl gap-4">
          <h2
            id="year-title"
            className="text-[28px] leading-[34px] font-semibold tracking-[-0.03em] text-balance sm:text-[40px] sm:leading-[44px]"
          >
            Miss a day and the streak resets. The year doesn&apos;t.
          </h2>
          <p className="text-base leading-7 text-pretty text-fg-muted sm:text-lg sm:leading-8">
            Every square is a day. It fills when you finish a task, tick a habit, focus or log your health. Gaps happen;
            the grid shows that they were the exception.
          </p>
        </div>
      </div>

      <figure className="mt-14">
        <div className="flex justify-end overflow-hidden lg:justify-start">
          <div className="grid shrink-0 gap-2 [--cell:14px] lg:[--cell:17px]">
            <div
              className="grid grid-flow-col gap-[4px] font-mono text-2xs text-fg-subtle"
              style={{ gridTemplateColumns: `repeat(${WEEKS}, var(--cell))` }}
              aria-hidden
            >
              {MONTHS.map((month, index) => (
                <span key={month} style={{ gridColumnStart: Math.floor((index * WEEKS) / 12) + 1 }}>
                  {month}
                </span>
              ))}
            </div>
            <div
              role="img"
              aria-label={`A sample year: ${activeDays} active days out of ${year.length}, longest streak ${longestRun} days`}
              className="grid grid-flow-col grid-rows-7 gap-[4px]"
            >
              {year.map((level, index) => (
                <span key={index} className={`size-[var(--cell)] rounded-[3px] ${LEVEL[level]}`} />
              ))}
            </div>
          </div>
        </div>
        <figcaption className="mt-6 flex flex-wrap gap-x-8 gap-y-2 font-mono text-xs text-fg-muted">
          <span>
            <span className="text-fg tabular-nums">{activeDays}</span> active days
          </span>
          <span>
            <span className="text-fg tabular-nums">{longestRun}</span> day longest streak
          </span>
          <span>
            <span className="text-fg tabular-nums">{year.length - activeDays}</span> days off, and that&apos;s fine
          </span>
        </figcaption>
      </figure>
    </div>
  </section>
);
