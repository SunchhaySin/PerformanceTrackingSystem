import { useState } from "react";
import type { Submission } from "../../../../types/assignments";

type Props = {
  submissions: Submission[];
  loading: boolean;
  error: string;
  onGraded: (s: Submission) => void;
};

const auth = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` });

function GradeRow({ sub, onSaved }: { sub: Submission; onSaved: (s: Submission) => void }) {
  const [score, setScore] = useState(sub.score?.toString() ?? "");
  const [note, setNote] = useState(sub.instructorNote ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/submission?action=grade", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...auth() },
        body: JSON.stringify({ submissionId: sub.id, score, instructorNote: note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not save");
      onSaved({
        ...sub,
        score: data.submission.score,
        instructorNote: data.submission.instructorNote,
        graded: true,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <li className="rounded-xl border border-(--color-border) p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium text-(--color-text)">
          {sub.student.firstName} {sub.student.lastName}
          <span className="ml-2 font-normal text-(--color-text-muted)">{sub.assignment.title}</span>
        </p>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            sub.status === "late"
              ? "bg-(--color-status-late-bg) text-(--color-status-late)"
              : "bg-(--color-status-submitted-bg) text-(--color-status-submitted)"
          }`}
        >
          {sub.status === "late" ? "Late" : "On time"}
        </span>
      </div>

      <p className="mt-2 whitespace-pre-wrap text-(--color-text)">{sub.studentNote || "(no text)"}</p>

      <div className="mt-3 grid gap-2 sm:grid-cols-[8rem_1fr_auto]">
        <input
          type="number" min={0} max={sub.assignment.maxScore} step="0.01"
          placeholder={`/ ${sub.assignment.maxScore}`}
          value={score} onChange={(e) => setScore(e.target.value)}
          className="h-10 rounded-lg border border-(--color-border) bg-transparent px-3 text-(--color-text)"
        />
        <input
          placeholder="Feedback (optional)" maxLength={5000}
          value={note} onChange={(e) => setNote(e.target.value)}
          className="h-10 rounded-lg border border-(--color-border) bg-transparent px-3 text-(--color-text)"
        />
        <button
          type="button" onClick={save} disabled={saving || score === ""}
          className="h-10 rounded-lg bg-(--color-primary-action) px-4 font-medium text-(--color-on-primary) hover:bg-(--color-primary-hover) disabled:opacity-60"
        >
          {saving ? "Saving…" : sub.graded ? "Update" : "Grade"}
        </button>
      </div>
      {error && <p className="mt-2 text-(--color-status-missing)">{error}</p>}
    </li>
  );
}

export default function GradesTab({ submissions, loading, error, onGraded }: Props) {
  const [filter, setFilter] = useState<"all" | "pending" | "graded">("pending");
  const [assignmentId, setAssignmentId] = useState("");

  if (loading) return <p className="text-sm text-(--color-text-muted)">Loading…</p>;
  if (error) return <p className="text-sm text-(--color-status-missing)">{error}</p>;

  const assignments = [...new Map(submissions.map((s) => [s.assignment.id, s.assignment.title]))];
  const inScope = submissions.filter((s) => !assignmentId || s.assignment.id === assignmentId);
  const pending = inScope.filter((s) => !s.graded).length;

  const shown = inScope.filter(
    (s) => filter === "all" || (filter === "pending" ? !s.graded : s.graded),
  );

  const pill = (id: typeof filter, label: string) => (
    <button
      key={id}
      type="button"
      onClick={() => setFilter(id)}
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        filter === id
          ? "bg-(--color-primary-action) text-(--color-on-primary)"
          : "border border-(--color-border) text-(--color-text-muted) hover:bg-(--color-primary-subtle)"
      }`}
    >
      {label}
    </button>
  );

  return (
    <section
      role="tabpanel"
      className="flex min-h-0 w-full min-w-0 max-w-full flex-col overflow-hidden rounded-3xl border border-(--color-border) bg-(--color-surface) p-4 shadow-xl sm:p-6"
    >
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-(--color-primary-action)">
        Grade submissions
      </h2>

      <div className="mb-4 flex flex-wrap items-center gap-2 shrink-0">
        {pill("pending", `Needs grading (${pending})`)}
        {pill("graded", `Graded (${inScope.length - pending})`)}
        {pill("all", "All")}

        {assignments.length > 1 && (
          <select
            value={assignmentId}
            onChange={(e) => setAssignmentId(e.target.value)}
            className="ml-auto h-8 rounded-lg border border-(--color-border) bg-transparent px-2 text-xs text-(--color-text)"
          >
            <option value="">All assignments</option>
            {assignments.map(([id, title]) => (
              <option key={id} value={id}>{title}</option>
            ))}
          </select>
        )}
      </div>

      {shown.length === 0 ? (
        <p className="text-sm text-(--color-text-muted)">
          {submissions.length === 0
            ? "No submissions to grade yet."
            : filter === "pending"
              ? "Everything is graded."
              : "Nothing to show."}
        </p>
      ) : (
        <ul className="flex w-full min-w-0 flex-1 flex-col gap-4 overflow-y-auto">
          {shown.map((s) => (
            <GradeRow key={s.id} sub={s} onSaved={onGraded} />
          ))}
        </ul>
      )}
    </section>
  );
}