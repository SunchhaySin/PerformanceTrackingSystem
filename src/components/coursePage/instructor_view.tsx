import { useEffect, type ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  ClipboardList,
  Inbox,
  GraduationCap,
} from "lucide-react";
import { useCourses } from "../../store/instructor/course_store";
import type { Course } from "../../types/course";
import AssignmentsTab from "./tabs/instructor/assignment_tab";
import SubmissionsTab from "./tabs/instructor/submissions_tabs";
import { useSubmissions } from "../../store/instructor/submission_store";
import { useAssignments } from "../../store/instructor/assignment_store";
import GradesTab from "./tabs/instructor/grade_tab";
import { useShallow } from "zustand/shallow";

const TABS = [
  { id: "students", label: "Students", icon: Users },
  { id: "assignments", label: "Assignments", icon: ClipboardList },
  { id: "submissions", label: "Submissions", icon: Inbox },
  { id: "grades", label: "Grades", icon: GraduationCap },
] as const;

type TabId = (typeof TABS)[number]["id"];

const isTab = (v: string | null): v is TabId => TABS.some((t) => t.id === v);

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-h-0 w-full min-w-0 max-w-full flex-col overflow-hidden rounded-3xl border border-(--color-border) bg-(--color-surface) p-4 shadow-xl sm:p-6">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-(--color-primary-action)">
        {title}
      </h2>
      {children}
    </section>
  );
}

function StudentsTab({ course }: { course: Course }) {
  const dropped = course.students.filter((s) => s.status === "dropped").length;
  const active = course.students.length - dropped;

  return (
    <Panel
      title={`Students (${active} enrolled${dropped ? `, ${dropped} dropped` : ""})`}
    >
      {course.students.length === 0 ? (
        <p className="text-sm text-(--color-text-muted)">No students yet.</p>
      ) : (
        <ul className="flex w-full min-w-0 flex-1 flex-col gap-3 overflow-y-auto">
          {course.students.map((s) => {
            const isDropped = s.status === "dropped";

            return (
              <li
                key={s.id}
                className={`w-full min-w-0 rounded-xl border p-4 ${
                  isDropped
                    ? "border-dashed border-(--color-border) opacity-60"
                    : "border-(--color-border)"
                }`}
              >
                {/* Student information */}
                <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-(--color-text)">
                      {s.firstName} {s.lastName}
                    </h3>
                    <p className="mt-1 break-all text-sm text-(--color-text-muted)">
                      {s.email}
                    </p>
                  </div>
                  <div className="ml-auto flex shrink-0 flex-col items-end gap-2">
                    <span
                      className={`self-end rounded-full px-2.5 py-1 text-xs font-medium ${
                        isDropped
                          ? "bg-(--color-status-missing-bg) text-(--color-status-missing)"
                          : "bg-(--color-status-submitted-bg) text-(--color-status-submitted)"
                      }`}
                    >
                      {isDropped ? "Dropped" : "Enrolled"}
                    </span>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-(--color-primary-subtle) px-3 py-1.5">
                      <span className="text-xs text-(--color-text-muted)">
                        Academic Year
                      </span>
                      <span className="text-xs font-semibold text-(--color-primary-action)">
                        {s.academicYear || "N/A"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Academic information */}
                <div className="mt-4 border-t border-(--color-border) pt-3">
                  <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-(--color-text-muted)">
                    Academic Information
                  </h4>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-(--color-text-muted)">
                        Faculty
                      </p>
                      <p className="mt-1 text-sm font-medium text-(--color-text)">
                        {s.faculty || "Not specified"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-(--color-text-muted)">Major</p>
                      <p className="mt-1 text-sm font-medium text-(--color-text)">
                        {s.major || "Not specified"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-(--color-text-muted)">
                        Division
                      </p>
                      <p className="mt-1 text-sm font-medium text-(--color-text)">
                        {s.division || "Not specified"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-(--color-text-muted)">
                        Enrolled Date
                      </p>
                      <p className="mt-1 text-sm font-medium text-(--color-text)">
                        {new Date(s.enrolledAt).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

export default function InstructorCourseView() {
  const { courseCode = "" } = useParams();
  const [params, setParams] = useSearchParams();

  const courses = useCourses((s) => s.courses);
  const loading = useCourses((s) => s.loading);
  const load = useCourses((s) => s.load);

  useEffect(() => {
    load();
  }, [load]);

  const {
    submissions,
    loading: subLoading,
    error: subError,
    load: loadSubmissions,
    update: updateSubmission,
  } = useSubmissions(
    useShallow((s) => ({
      submissions: s.submissions,
      loading: s.loading,
      error: s.error,
      load: s.load,
      update: s.update,
    })),
  );

  const {
    assignments,
    loading: assignmentLoading,
    error: assignmentError,
    load: loadAssignments,
  } = useAssignments(
    useShallow((s) => ({
      assignments: s.assignments,
      loading: s.loading,
      error: s.error,
      load: s.load,
    })),
  );
  
  useEffect(() => {
    if (!course) return;
    loadSubmissions(courseCode);
    loadAssignments(course!.id);
  }, [courseCode, loadSubmissions]);
  
  const tabParam = params.get("tab");
  const tab: TabId = isTab(tabParam) ? tabParam : "students"; // default tab
  
  const course = courses.find(
    (c) => c.courseCode.toUpperCase() === courseCode.toUpperCase(),
  );

  const back = (
    <Link
      to="/instructor"
      className="mb-4 inline-flex items-center gap-2 text-sm text-(--color-primary-action) hover:underline"
    >
      <ArrowLeft className="size-4" /> Back to courses
    </Link>
  );

  if (!course) {
    return (
      <div className="mx-auto flex w-full min-w-0 max-w-3xl flex-col p-4 sm:p-6">
        {back}
        <p className="text-(--color-text-muted)">
          {loading
            ? "Loading course…"
            : `Course "${courseCode}" was not found.`}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-full w-full min-w-0 max-w-3xl min-h-0 flex-col overflow-hidden p-4 sm:p-6">
      {back}

      <header className="rounded-3xl border border-(--color-border) bg-(--color-surface) p-6 shadow-xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-(--color-primary-action)">
          {course.courseCode}
        </p>
        <h1 className="text-2xl font-bold text-(--color-text)">
          {course.courseName}
        </h1>
        <p className="mt-1 text-sm text-(--color-text-muted)">
          {course.faculty} / {course.major}
        </p>
        <p className="mt-3 text-sm text-(--color-text)">
          {course.numEnrolled}/{course.numSeats} seats filled
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Course sections"
        className="mt-6 flex w-full min-w-0 max-w-full gap-1 overflow-x-auto rounded-xl border border-(--color-border) bg-(--color-surface) p-1"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() =>
                setParams(id === "students" ? {} : { tab: id }, {
                  replace: true,
                })
              }
              className={`flex flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-(--color-primary-action) text-(--color-on-primary) shadow-sm"
                  : "text-(--color-text-muted) hover:bg-(--color-primary-subtle) hover:text-(--color-text)"
              }`}
            >
              <Icon className="size-4" />
              {label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden">
        {tab === "students" && <StudentsTab course={course} />}
        {tab === "assignments" && (
          <AssignmentsTab
            course={course}
            assignments={assignments}
            loading={assignmentLoading}
            error={assignmentError}
            onRefresh={() => {
              if (course?.id) loadAssignments(course.id);
            }}
          />
        )}
        {tab === "submissions" && (
          <SubmissionsTab
            submissions={submissions}
            loading={subLoading}
            error={subError}
            onRefresh={() => loadSubmissions(courseCode)}
          />
        )}
        {tab === "grades" && (
          <GradesTab
            submissions={submissions}
            loading={subLoading}
            error={subError}
            onGraded={updateSubmission}
          />
        )}
      </div>
    </div>
  );
}
