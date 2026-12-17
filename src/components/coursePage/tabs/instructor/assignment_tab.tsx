import { useEffect, useState } from "react";
import { Plus, ClipboardList, RefreshCw } from "lucide-react";
import type { Course } from "../../../../types/course";
import { useAssignments } from "../../../../store/instructor/assignment_store";
import CreateAssignment from "../../../dialogs/assignment/create_assignment";
import Modal from "../../../modal";
import type { Assignment } from "../../../../types/assignments";

interface assignmentProps {
  course: Course;
  assignments: Assignment[];
  loading: boolean;
  error: string;
  onRefresh: () => void;
}

export default function AssignmentsTab({ course, assignments, loading, error, onRefresh }: assignmentProps) {
  const [isCreateAssignment, setIsCreateAssignment] = useState(false);
  const getDueStatus = (dueDate: string) => {
    const now = new Date();
    const due = new Date(dueDate);
    const hoursRemaining = (due.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursRemaining <= 0) {
      return {
        label: "Due",
        style: "bg-(--color-status-missing)/10 text-(--color-status-missing)",
      };
    }

    if (hoursRemaining <= 24) {
      return {
        label: "Near due",
        style: "bg-amber-500/10 text-amber-600",
      };
    }

    return {
      label: "Active",
      style: "bg-emerald-500/10 text-emerald-600",
    };
  };

  return (
    <section className="flex min-h-0 flex-col rounded-3xl border border-(--color-border) bg-(--color-surface) p-6 shadow-xl">
      <div className="mb-5 flex shrink-0 items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-(--color-primary-action)">
          Assignments
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Refresh assignments"
            className="rounded-lg p-2 text-(--color-text-muted) hover:bg-(--color-primary-subtle) hover:text-(--color-text)"
          >
            <RefreshCw className="size-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsCreateAssignment(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-(--color-primary-action) px-4 py-2 text-sm font-medium text-(--color-on-primary) hover:bg-(--color-primary-hover)"
          >
            <Plus className="size-4" />
            Create assignment
          </button>
        </div>
      </div>
      <hr className="text-(--color-border)" />
      <div className="min-h-0 flex-1 overflow-y-auto mt-4">
        {loading ? (
          <p className="text-sm text-(--color-text-muted)">
            Loading assignments...
          </p>
        ) : error ? (
          <p className="text-sm text-(--color-status-missing)">{error}</p>
        ) : assignments.length === 0 ? (
          <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
            <ClipboardList className="size-10 text-(--color-text-muted)" />
            <p className="font-medium text-(--color-text)">
              No assignments yet
            </p>
            <p className="text-sm text-(--color-text-muted)">
              Create an assignment to get started.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {assignments.map((assignment) => (
              <li
                key={assignment.id}
                className="rounded-xl border border-(--color-border) p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-medium text-(--color-text)">
                      {assignment.title}
                    </h3>

                    <p className="mt-1 text-sm text-(--color-text-muted)">
                      Due: {new Date(assignment.dueDate).toLocaleString()}
                    </p>

                    <p className="text-sm text-(--color-text-muted)">
                      Maximum score: {assignment.maxScore}
                    </p>
                  </div>

                  {(() => {
                    const status = getDueStatus(assignment.dueDate);

                    return (
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${status.style}`}
                      >
                        {status.label}
                      </span>
                    );
                  })()}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {isCreateAssignment && (
        <Modal onClose={() => setIsCreateAssignment(false)}>
          <CreateAssignment
            course={course}
            onSuccess={(assignment) => {
              useAssignments.getState().add(assignment);
              setIsCreateAssignment(false);
            }}
          />
        </Modal>
      )}
    </section>
  );
}
