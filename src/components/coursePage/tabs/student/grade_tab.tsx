import type { StudentAssignment } from "../../../../types/assignments";

type Props = { assignments: StudentAssignment[]; loading: boolean; error: string };

export default function GradesTab({ assignments, loading, error }: Props) {
  const graded = assignments.filter((a) => a.graded);
  const earned = graded.reduce((sum, a) => sum + (a.score ?? 0), 0);
  const possible = graded.reduce((sum, a) => sum + a.maxScore, 0);
  const percent = possible > 0 ? Math.round((earned / possible) * 1000) / 10 : null;

  return (
    <section
      role="tabpanel"
      className="flex min-h-0 w-full min-w-0 max-w-full flex-col overflow-hidden rounded-3xl border border-(--color-border) bg-(--color-surface) p-6 shadow-xl"
    >
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-(--color-primary-action)">
        Grades
      </h2>

      {error && <p className="mb-2 text-sm text-(--color-status-missing)">{error}</p>}

      {loading && assignments.length === 0 ? (
        <p className="text-sm text-(--color-text-muted)">Loading…</p>
      ) : assignments.length === 0 ? (
        <p className="text-sm text-(--color-text-muted)">No assignments yet.</p>
      ) : (
        <>
          <div className="mb-4 rounded-xl bg-(--color-primary-subtle) p-4">
            <p className="text-sm text-(--color-text-muted)">Overall (graded work only)</p>
            <p className="text-2xl font-bold text-(--color-text)">
              {percent === null ? "—" : `${percent}%`}
              {percent !== null && (
                <span className="ml-2 text-sm font-normal text-(--color-text-muted)">
                  {earned} / {possible} points
                </span>
              )}
            </p>
            <p className="text-xs text-(--color-text-muted)">
              {graded.length} of {assignments.length} assignments graded
            </p>
          </div>

          <ul className="flex min-h-0 w-full min-w-0 flex-1 flex-col gap-2 overflow-y-auto">
            {assignments.map((a) => (
              <li key={a.id} className="rounded-xl border border-(--color-border) p-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-(--color-text)">{a.title}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      a.graded
                        ? "bg-(--color-status-graded-bg) text-(--color-status-graded)"
                        : "bg-(--color-primary-subtle) text-(--color-text-muted)"
                    }`}
                  >
                    {a.graded
                      ? `${a.score} / ${a.maxScore}`
                      : a.status === "not_submitted"
                        ? "Not submitted"
                        : "Awaiting grade"}
                  </span>
                </div>
                {a.graded && a.instructorNote && (
                  <p className="mt-1 text-(--color-text-muted)">{a.instructorNote}</p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}