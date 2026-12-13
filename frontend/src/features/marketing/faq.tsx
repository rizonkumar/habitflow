import { Icon } from "@/components/ui/icon";
import { Section, SectionHeading } from "./layout";

const QUESTIONS = [
  {
    question: "Is it free?",
    answer: "Yes. Every feature is open to every account, and the code is on GitHub if you'd rather run it yourself.",
  },
  {
    question: "Can I look around before signing up?",
    answer:
      "Sign in with the demo workspace from the login page. It's filled with five months of tasks, habits, focus sessions and health logs so you can see how it feels in use.",
  },
  {
    question: "Does it work for a team?",
    answer:
      "Projects are shared. Invite people by email as admins, editors or viewers, assign cards and filter the board to what's yours. Personal tasks, habits and health stay private to you.",
  },
  {
    question: "Can I get my data out?",
    answer:
      "Tasks, habits, focus sessions and health logs each export to CSV from Settings, ready for any spreadsheet.",
  },
  {
    question: "Does it work on my phone?",
    answer:
      "The whole app is responsive: the sidebar becomes a drawer, dialogs become sheets, and the timer keeps running if you lock the screen.",
  },
  {
    question: "What is it built with?",
    answer:
      "Next.js 16 and React 19 on the front, with TanStack Query and Zod. An Express 5 API on MongoDB behind it, with JWT sessions that rotate.",
  },
];

export const Faq = () => (
  <Section id="faq" labelledBy="faq-title">
    <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
      <SectionHeading id="faq-title" title="Questions" />
      <div className="border-t border-border">
        {QUESTIONS.map((item) => (
          <details key={item.question} className="group border-b border-border">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-5 text-base font-medium [&::-webkit-details-marker]:hidden">
              {item.question}
              <Icon
                name="chevronDown"
                size={18}
                className="text-fg-muted transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <p className="max-w-2xl pb-5 text-sm leading-6 text-fg-muted">{item.answer}</p>
          </details>
        ))}
      </div>
    </div>
  </Section>
);
