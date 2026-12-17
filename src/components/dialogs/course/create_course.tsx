import { useState, type FormEvent, type ReactNode } from "react";
import { Hash, BookOpen, Building2, GraduationCap, Users, CircleAlert } from "lucide-react";
import type { Course } from "../../../types/course";

const FACULTIES: Record<string, string[]> = {
  Engineering: ["Computer Science", "Civil Engineering", "Electrical Engineering", "Mechanical Engineering"],
  Business: ["Accounting", "Finance", "Marketing", "Management"],
  Science: ["Mathematics", "Physics", "Chemistry", "Biology"],
  "Arts & Humanities": ["Languages", "History", "Philosophy", "Design"],
  Education: ["Primary Education", "Secondary Education", "Educational Technology"],
};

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
    <label className={`flex flex-col gap-1 text-sm text-(--color-text) ${className}`}>
      {label}
      <div className={inputBox}>
        {icon && <span className="text-(--color-text-muted) [&>svg]:size-5">{icon}</span>}
        {children}
      </div>
    </label>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 w-full border-b border-(--color-border) pb-1 text-xs font-semibold uppercase tracking-wide text-(--color-primary-action)">
        {title}
      </legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

const initial_form_values = {
  courseCode: "",
  courseName: "",
  faculty: "",
  major: "",
  numSeats: "",
};

export default function CreateCourse({
  onSuccess,
}: {
  onSuccess?: (course: Course) => void;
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

    const seats = Number(formData.numSeats);
    if (!Number.isInteger(seats) || seats < 1 || seats > 1000) {
      return setError("Seats must be a whole number between 1 and 1000");
    }

    setLoading(true);
    try {
      const res = await fetch("/api/course?action=create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          courseCode: formData.courseCode.trim().toUpperCase(),
          courseName: formData.courseName.trim(),
          faculty: formData.faculty,
          major: formData.major,
          numSeats: seats,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Could not add course");
      }

      const { course } = await res.json();
      setFormData(initial_form_values);

       onSuccess?.(course as Course);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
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
        <h1 className="text-2xl font-semibold text-(--color-primary-action)">Add course</h1>
        <p className="text-sm text-(--color-text-muted)">Create a course for students to enroll in</p>
      </div>

      <Section title="Course details">
        <Field label="Course code" icon={<Hash />}>
          <input
            required
            maxLength={20}
            placeholder="e.g. CS101"
            value={formData.courseCode}
            onChange={set("courseCode")}
            className={inputEl}
          />
        </Field>
        <Field label="Number of seats" icon={<Users />}>
          <input
            type="number"
            required
            min={1}
            max={1000}
            step={1}
            placeholder="e.g. 40"
            value={formData.numSeats}
            onChange={set("numSeats")}
            className={inputEl}
          />
        </Field>
        <Field label="Course name" icon={<BookOpen />} className="sm:col-span-2">
          <input
            required
            maxLength={150}
            placeholder="e.g. Introduction to Programming"
            value={formData.courseName}
            onChange={set("courseName")}
            className={inputEl}
          />
        </Field>
      </Section>

      <Section title="Department">
        <Field label="Faculty" icon={<Building2 />}>
          <select
            required
            value={formData.faculty}
            onChange={(e) => setFormData((p) => ({ ...p, faculty: e.target.value, major: "" }))}
            className={inputEl}
          >
            <option value="">Select…</option>
            {Object.keys(FACULTIES).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </Field>
        <Field label="Major" icon={<GraduationCap />}>
          <select
            required
            disabled={!formData.faculty}
            value={formData.major}
            onChange={set("major")}
            className={inputEl}
          >
            <option value="">{formData.faculty ? "Select…" : "Choose a faculty first"}</option>
            {(FACULTIES[formData.faculty] ?? []).map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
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
          {loading ? "Adding course…" : "Add course"}
        </button>
      </div>
    </form>
  );
}