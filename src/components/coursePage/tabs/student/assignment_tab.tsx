import { useState } from "react";
import type { StudentAssignment } from "../../../../types/assignments";

type Props = {
  assignments: StudentAssignment[];
  canSubmit: boolean;
  loading: boolean;
  error: string;
  onSubmit: (assignmentId: string, note: string) => Promise<void>;
};

const BADGE: Record<StudentAssignment["status"], string> = {
  not_submitted: "bg-(--color-status-missing-bg) text-(--color-status-missing)",
  submitted: "bg-(--color-status-submitted-bg) text-(--color-status-submitted)",
  late: "bg-(--color-status-late-bg) text-(--color-status-late)",
};
const LABEL = {
  not_submitted: "Not submitted",
  submitted: "Submitted",
  late: "Late",
} as const;

function AssignmentCard({
  a,
  canSubmit,
  onSubmit,
}: {
  a: StudentAssignment;
  canSubmit: boolean;
  onSubmit: Props["onSubmit"];
}) {
  const [draft, setDraft] = useState(a.studentNote ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const overdue =
    a.status === "not_submitted" && new Date(a.dueAt) < new Date();
  const unchanged = draft.trim() === (a.studentNote ?? "").trim();

  async function send() {
    setBusy(true);
    setError("");
    try {
      await onSubmit(a.id, draft);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="w-full min-w-0 max-w-full shrink-0 overflow-hidden rounded-xl border border-(--color-border) p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-(--color-text)">{a.title}</h3>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${BADGE[a.status]}`}
        >
          {LABEL[a.status]}
        </span>
      </div>

      <p className="mt-1 text-(--color-text-muted)">
        Due {new Date(a.dueAt).toLocaleString()} · {a.maxScore} points
        {overdue && (
          <span className="ml-2 font-medium text-(--color-status-missing)">
            Overdue
          </span>
        )}
      </p>
      {a.submittedAt && (
        <p className="text-xs text-(--color-text-muted)">
          Submitted {new Date(a.submittedAt).toLocaleString()}
        </p>
      )}

      {a.graded ? (
        <div className="mt-3 rounded-lg bg-(--color-primary-subtle) p-3">
          <p className="font-medium text-(--color-text)">
            Grade: {a.score} / {a.maxScore}
          </p>
          {a.instructorNote && (
            <p className="mt-1 text-(--color-text-muted)">{a.instructorNote}</p>
          )}
          <p className="mt-2 whitespace-pre-wrap text-(--color-text)">
            {a.studentNote}
          </p>
        </div>
      ) : canSubmit ? (
        <div className="mt-3 flex w-full min-w-0 max-w-full flex-col gap-2">
          <textarea
            rows={4}
            maxLength={5000}
            placeholder="Write your submission…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="block w-full min-w-0 max-w-full resize-y rounded-lg border border-(--color-border) bg-transparent p-3 text-(--color-text) outline-none focus:border-(--color-primary) focus:ring-2 focus:ring-(--color-primary-border)"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-(--color-text-muted)">
              {draft.length}/5000
            </span>
            <button
              type="button"
              onClick={send}
              disabled={busy || !draft.trim() || unchanged}
              className="h-10 rounded-lg bg-(--color-primary-action) px-4 font-medium text-(--color-on-primary) hover:bg-(--color-primary-hover) disabled:opacity-60"
            >
              {busy
                ? "Submitting…"
                : a.status === "not_submitted"
                  ? "Submit"
                  : "Resubmit"}
            </button>
          </div>
          {error && <p className="text-(--color-status-missing)">{error}</p>}
        </div>
      ) : (
        a.studentNote && (
          <p className="mt-3 whitespace-pre-wrap text-(--color-text)">
            {a.studentNote}
          </p>
        )
      )}
    </li>
  );
}

export default function AssignmentsTab({
  assignments,
  canSubmit,
  loading,
  error,
  onSubmit,
}: Props) {
  return (
    <section
      role="tabpanel"
      className="flex min-h-0 w-full min-w-0 max-w-full flex-col overflow-hidden rounded-3xl border border-(--color-border) bg-(--color-surface) p-6 shadow-xl"
    >
      <h2 className="mb-3 shrink-0 text-sm font-semibold uppercase tracking-wide text-(--color-primary-action)">
        Assignments
      </h2>

      {error && (
        <p className="mb-2 shrink-0 text-sm text-(--color-status-missing)">{error}</p>
      )}

      {loading && assignments.length === 0 ? (
        <p className="text-sm text-(--color-text-muted)">Loading…</p>
      ) : assignments.length === 0 ? (
        <p className="text-sm text-(--color-text-muted)">No assignments yet.</p>
      ) : (
        <ul className="flex min-h-0 w-full min-w-0 flex-1 flex-col gap-2 overflow-y-auto">
          {assignments.map((a) => (
            <AssignmentCard
              key={a.id}
              a={a}
              canSubmit={canSubmit}
              onSubmit={onSubmit}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
