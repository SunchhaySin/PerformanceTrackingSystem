import { RefreshCw } from "lucide-react";
import type { Submission } from "../../../../types/assignments";

type Props = {
  submissions: Submission[];
  loading: boolean;
  error: string;
  onRefresh: () => void;
};

export default function SubmissionsTab({ submissions, loading, error, onRefresh }: Props) {
  if (loading) return <p className="text-sm text-(--color-text-muted)">Loading…</p>;
  if (error) return <p className="text-sm text-(--color-status-missing)">{error}</p>;

  // group by student
  const groups = new Map<string, { student: Submission["student"]; items: Submission[] }>();
  for (const s of submissions) {
    const g = groups.get(s.student.id) ?? { student: s.student, items: [] };
    g.items.push(s);
    groups.set(s.student.id, g);
  }
  const students = [...groups.values()].sort((a, b) =>
    a.student.lastName.localeCompare(b.student.lastName),
  );

  return (
    <section
      role="tabpanel"
      className="flex min-h-0 w-full min-w-0 max-w-full flex-col overflow-hidden rounded-3xl border border-(--color-border) bg-(--color-surface) p-4 shadow-xl sm:p-6"
    >
       <div className="mb-3 flex min-w-0 items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-(--color-primary-action)">
          Submissions ({students.length} {students.length === 1 ? "student" : "students"})
        </h2>
        <button
          type="button"
          onClick={onRefresh}
          aria-label="Refresh submissions"
          className="rounded-lg p-2 text-(--color-text-muted) hover:bg-(--color-primary-subtle) hover:text-(--color-text)"
        >
          <RefreshCw className="size-4" />
        </button>
      </div>

      {students.length === 0 ? (
        <p className="text-sm text-(--color-text-muted)">No submissions yet.</p>
      ) : (
        <ul className="flex w-full min-w-0 flex-1 flex-col gap-4 overflow-y-auto">
          {students.map(({ student, items }) => (
            <li key={student.id} 
              className="w-full min-w-0 max-w-full shrink-0 overflow-hidden rounded-xl border border-(--color-border) p-3 sm:p-4">
              <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2">
                <p className="min-w-0 wrap-break-words font-medium text-(--color-text)">
                  {student.firstName} {student.lastName}
                  <span className="ml-2 break-all text-sm font-normal text-(--color-text-muted)">
                    {student.email}
                  </span>
                </p>
                <span className="shrink-0 text-xs text-(--color-text-muted)">
                  {items.length} {items.length === 1 ? "submission" : "submissions"}
                </span>
              </div>

              <ul className="mt-3 flex w-full min-w-0 flex-col gap-3">
                {items.map((s) => (
                  <li key={s.id} 
                    className="w-full min-w-0 max-w-full overflow-hidden rounded-lg bg-(--color-primary-subtle) p-3 text-sm">
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                      <p className="min-w-0 wrap-break-words font-medium text-(--color-text)">{s.assignment.title}</p>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            s.status === "late"
                              ? "bg-(--color-status-late-bg) text-(--color-status-late)"
                              : "bg-(--color-status-submitted-bg) text-(--color-status-submitted)"
                          }`}
                        >
                          {s.status === "late" ? "Late" : "On time"}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            s.graded
                              ? "bg-(--color-status-graded-bg) text-(--color-status-graded)"
                              : "bg-(--color-surface) text-(--color-text-muted)"
                          }`}
                        >
                          {s.graded ? `${s.score} / ${s.assignment.maxScore}` : "Not graded"}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 wrap-break-words text-xs text-(--color-text-muted)">
                      Submitted {new Date(s.submittedAt).toLocaleString()}
                    </p>
                    <p className="mt-2 wrap-break-words whitespace-pre-wrap text-(--color-text)">
                      {s.studentNote || "(no text)"}
                    </p>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}