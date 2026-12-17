import { useEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ClipboardList, GraduationCap } from "lucide-react";
import { useStudent } from "../../store/students/course_store";
import { useStudentWork } from "../../store/students/submission_store";
import AssignmentsTab from "./tabs/student/assignment_tab";
import GradesTab from "./tabs/student/grade_tab";
const TABS = [
  { id: "assignments", label: "Assignments", icon: ClipboardList },
  { id: "grades", label: "Grades", icon: GraduationCap },
] as const;

type TabId = (typeof TABS)[number]["id"];
const isTab = (v: string | null): v is TabId => TABS.some((t) => t.id === v);

export default function StudentCourseView() {
  const { courseCode = "" } = useParams();
  const [params, setParams] = useSearchParams();

  const courses = useStudent((s) => s.courses);
  const coursesLoading = useStudent((s) => s.loading);
  const loadCourses = useStudent((s) => s.load);

  const assignments = useStudentWork((s) => s.assignments);
  const canSubmit = useStudentWork((s) => s.canSubmit);
  const workLoading = useStudentWork((s) => s.loading);
  const workError = useStudentWork((s) => s.error);
  const loadWork = useStudentWork((s) => s.load);
  const submit = useStudentWork((s) => s.submit);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  useEffect(() => {
    if (courseCode) loadWork(courseCode);
  }, [courseCode, loadWork]);

  const tabParam = params.get("tab");
  const tab: TabId = isTab(tabParam) ? tabParam : "assignments";

  const course = courses.find((c) => c.courseCode.toUpperCase() === courseCode.toUpperCase());

  const back = (
    <Link
      to="/dashboard"
      className="mb-4 inline-flex items-center gap-2 text-sm text-(--color-primary-action) hover:underline"
    >
      <ArrowLeft className="size-4" /> Back to my courses
    </Link>
  );

  if (!course) {
    return (
      <div className="mx-auto w-full max-w-3xl p-6">
        {back}
        <p className="text-(--color-text-muted)">
          {coursesLoading ? "Loading course…" : `Course "${courseCode}" was not found.`}
        </p>
      </div>
    );
  }

  const dropped = course.status === "dropped";
  const todo = assignments.filter((a) => a.status === "not_submitted").length;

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
          <b>Instructor:</b> {course.instructor.firstName}{" "}
          {course.instructor.lastName}
          <span className="ml-2 text-(--color-text-muted)">
            {course.instructor.email}
          </span>
        </p>
        {dropped && (
          <p className="mt-3 rounded-lg bg-(--color-status-missing-bg) px-3 py-2 text-sm text-(--color-status-missing)">
            You dropped this course. You can still see your work and grades, but
            you can't submit.
          </p>
        )}
      </header>

      <div
        role="tablist"
        aria-label="Course sections"
        className="mt-6 flex gap-1 rounded-xl border border-(--color-border) bg-(--color-surface) p-1"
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
                setParams(id === "assignments" ? {} : { tab: id }, {
                  replace: true,
                })
              }
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-(--color-primary-action) text-(--color-on-primary) shadow-sm"
                  : "text-(--color-text-muted) hover:bg-(--color-primary-subtle) hover:text-(--color-text)"
              }`}
            >
              <Icon className="size-4" />
              {label}
              {id === "assignments" && todo > 0 && (
                <span className="rounded-full bg-(--color-status-missing-bg) px-1.5 text-xs text-(--color-status-missing)">
                  {todo}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden">
        {tab === "assignments" && (
          <AssignmentsTab
            assignments={assignments}
            canSubmit={canSubmit}
            loading={workLoading}
            error={workError}
            onSubmit={submit}
          />
        )}
        {tab === "grades" && (
          <GradesTab
            assignments={assignments}
            loading={workLoading}
            error={workError}
          />
        )}
      </div>
    </div>
  );
}