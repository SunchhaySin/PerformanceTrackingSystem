import { useState, type FormEvent, type ReactNode } from "react";
import {
  BookOpen,
  ClipboardList,
  CalendarDays,
  Award,
  CircleAlert,
  FileText,
} from "lucide-react";
import type { Course } from "../../../types/course";
import type { Assignment } from "../../../types/assignments";

const inputBox =
  "flex items-center gap-2 rounded-lg border border-(--color-border) bg-(--color-surface) px-3 " +
  "focus-within:border-(--color-primary) focus-within:ring-2 focus-within:ring-(--color-primary-border)";

const inputEl =
  "h-11 w-full bg-transparent text-(--color-text) outline-none placeholder:text-(--color-text-muted) disabled:text-(--color-text-muted)";

function Field({
  label,
  icon,
  children,
  className = "",
}: {
  label: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label
      className={`flex flex-col gap-1 text-sm text-(--color-text) ${className}`}
    >
      {label}
      <div className={inputBox}>
        {icon && (
          <span className="text-(--color-text-muted) [&>svg]:size-5">
            {icon}
          </span>
        )}
        {children}
      </div>
    </label>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 w-full border-b border-(--color-border) pb-1 text-xs font-semibold uppercase tracking-wide text-(--color-primary-action)">
        {title}
      </legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {children}
      </div>
    </fieldset>
  );
}

const initial_form_values = {
  title: "",
  description: "",
  dueDate: "",
  maxScore: "100",
};

export default function CreateAssignment({
  course,
  onSuccess,
}: {
  course: Course;
  onSuccess?: (assignment: Assignment) => void;
}) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(initial_form_values);

  const set =
    (k: keyof typeof initial_form_values) =>
    (e: { target: { value: string } }) =>
      setFormData((p) => ({ ...p, [k]: e.target.value }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const title = formData.title.trim();
    const description = formData.description.trim();
    const maxScore = Number(formData.maxScore);
    const dueDate = new Date(formData.dueDate);

    if (!title) {
      return setError("Please provide an assignment title");
    }

    if (Number.isNaN(dueDate.getTime())) {
      return setError("Please provide a valid due date");
    }

    if (!Number.isFinite(maxScore) || maxScore <= 0 || maxScore > 999.99) {
      return setError("Maximum score must be between 0.01 and 999.99");
    }

    setLoading(true);

    try {
      const res = await fetch("/api/assignment/create_assignment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          courseId: course.id,
          title,
          description: description || null,
          dueDate: dueDate.toISOString(),
          maxScore,
        }),
      });

      const body = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(body.error ?? "Could not create assignment");
      }

      setFormData(initial_form_values);
      onSuccess?.(body.assignment as Assignment);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex max-h-[90dvh] w-full max-w-2xl flex-col gap-5 overflow-y-auto rounded-2xl border border-(--color-border) bg-(--color-surface) p-6 shadow-xl sm:p-8"
    >
      <div>
        <h1 className="text-2xl font-semibold text-(--color-primary-action)">
          Create assignment
        </h1>
        <p className="text-sm text-(--color-text-muted)">
          Create an assignment for {course.courseCode} · {course.courseName}
        </p>
      </div>

      <Section title="Assignment details">
        <Field
          label="Assignment title"
          icon={<ClipboardList />}
          className="sm:col-span-2"
        >
          <input
            required
            maxLength={200}
            placeholder="e.g. Database Design Project"
            value={formData.title}
            onChange={set("title")}
            className={inputEl}
          />
        </Field>

        <Field
          label="Maximum score"
          icon={<Award />}
        >
          <input
            type="number"
            required
            min={0.01}
            max={999.99}
            step={0.01}
            placeholder="e.g. 100"
            value={formData.maxScore}
            onChange={set("maxScore")}
            className={inputEl}
          />
        </Field>

        <Field
          label="Due date"
          icon={<CalendarDays />}
        >
          <input
            type="datetime-local"
            required
            value={formData.dueDate}
            onChange={set("dueDate")}
            className={inputEl}
          />
        </Field>

        <Field
          label="Description / Instructions"
          icon={<FileText />}
          className="sm:col-span-2"
        >
          <textarea
            rows={5}
            maxLength={5000}
            placeholder="Describe the assignment requirements and instructions..."
            value={formData.description}
            onChange={set("description")}
            className="min-h-28 w-full resize-y bg-transparent py-3 text-(--color-text) outline-none placeholder:text-(--color-text-muted)"
          />
        </Field>
      </Section>

      {error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-(--color-status-missing-bg) px-3 py-2 text-sm text-(--color-status-missing)"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      <div className="flex shrink-0">
        <button
          type="submit"
          disabled={loading}
          className="h-11 flex-1 rounded-lg bg-(--color-primary-action) font-medium text-(--color-on-primary) hover:bg-(--color-primary-hover) disabled:opacity-60"
        >
          {loading ? "Creating assignment…" : "Create assignment"}
        </button>
      </div>
    </form>
  );
}
