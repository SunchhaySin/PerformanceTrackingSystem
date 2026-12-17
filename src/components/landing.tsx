import {
  GraduationCap, Presentation, CalendarClock, CheckCircle2, ClipboardCheck, MessageSquareText,
} from "lucide-react";

type Role = "student" | "instructor";

type LandingProps = {
  onLogin: (role?: Role) => void;
  onCreateProfile: () => void;
};

const features = [
  { icon: CalendarClock, title: "Due dates", text: "Every assignment with a clear deadline." },
  { icon: CheckCircle2, title: "Submission status", text: "Not submitted, submitted or late, shown automatically." },
  { icon: ClipboardCheck, title: "Grading", text: "Instructors score work and track the whole class." },
  { icon: MessageSquareText, title: "Notes", text: "Students and instructors can leave notes on each task." },
];

const roles = [
  {
    role: "student" as const,
    icon: GraduationCap,
    title: "I'm a student",
    points: ["See your assignments and due dates", "Submit work and add notes", "View your grades and feedback"],
  },
  {
    role: "instructor" as const,
    icon: Presentation,
    title: "I'm an instructor",
    points: ["Create and manage assignments", "Review submissions and grade them", "Follow each student's progress"],
  },
];

export default function Landing({ onLogin, onCreateProfile }: LandingProps) {
  return (
    <div className="flex w-full flex-1 flex-col items-center justify-center gap-10 bg-linear-to-b from-(--color-primary-subtle) to-(--color-background) px-4 py-10 sm:py-16">
      <section className="max-w-3xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-(--color-text) sm:text-4xl">
          Track assignments and grades in one place
        </h1>
        <p className="mt-3 text-(--color-text-muted)">
          Students see what is due and how they are doing. Instructors assign work,
          grade submissions and give feedback.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => onLogin()}
            className="h-11 rounded-lg bg-(--color-primary) px-6 font-medium text-(--color-on-primary) hover:bg-(--color-primary-hover)"
          >
            Login
          </button>
          <button
            type="button"
            onClick={onCreateProfile}
            className="h-11 rounded-lg border border-(--color-primary-action) px-6 font-medium text-(--color-primary-action)"
          >
            Create profile
          </button>
        </div>
      </section>

      <section className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
        {roles.map(({ role, icon: Icon, title, points }) => (
          <button
            key={role}
            type="button"
            onClick={() => onLogin(role)}
            className="flex flex-col gap-3 rounded-2xl border border-(--color-border) bg-(--color-surface) p-6 text-left shadow-sm transition hover:shadow-md"
          >
            <span className="flex size-11 items-center justify-center rounded-xl bg-(--color-primary-soft) text-(--color-primary-action)">
              <Icon className="size-6" />
            </span>
            <span className="text-lg font-semibold text-(--color-text)">{title}</span>
            <ul className="flex flex-col gap-1 text-sm text-(--color-text-muted)">
              {points.map((p) => (
                <li key={p}>• {p}</li>
              ))}
            </ul>
            <span className="text-sm font-medium text-(--color-primary-action) hover:bg-(--color-primary-action) hover:text-(--color-text) rounded-lg w-fit px-3 py-1.5">Login as {role} →</span>
          </button>
        ))}
      </section>

      <section className="grid w-full max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex flex-col gap-1 text-center">
            <Icon className="mx-auto size-6 text-primary-action" />
            <p className="text-sm font-semibold text-text">{title}</p>
            <p className="text-xs text-text-muted">{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}