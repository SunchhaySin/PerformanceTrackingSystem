import { useEffect, type ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Users, ClipboardList, Inbox, GraduationCap } from "lucide-react";
import { useCourses } from "../../store/instructor/course_store";
import type { Course } from "../../types/course";
import AssignmentsTab from "../instructor/assignment_tab";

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
    <section
      role="tabpanel"
      className="rounded-3xl border border-(--color-border) bg-(--color-surface) p-6 shadow-xl"
    >
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-(--color-primary-action)">
        {title}
      </h2>
      {children}
    </section>
  );
}

function StudentsTab({ course }: { course: Course }) {
  return (
    <Panel title="Enrolled students">
      {course.students.length === 0 ? (
        <p className="text-sm text-(--color-text-muted)">No students enrolled yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {course.students.map((s) => (
            <li
              key={s.id}
              className="rounded-xl border border-(--color-border) p-3 text-sm text-(--color-text)"
            >
              {s.firstName} {s.lastName}
              <span className="ml-2 text-(--color-text-muted)">{s.email}</span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function ComingSoon({ title }: { title: string }) {
  return (
    <Panel title={title}>
      <p className="text-sm text-(--color-text-muted)">Nothing here yet.</p>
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

  const tabParam = params.get("tab");
  const tab: TabId = isTab(tabParam) ? tabParam : "students";   // default tab

  const course = courses.find((c) => c.courseCode.toUpperCase() === courseCode.toUpperCase());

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
      <div className="mx-auto w-full max-w-3xl p-6">
        {back}
        <p className="text-(--color-text-muted)">
          {loading ? "Loading course…" : `Course "${courseCode}" was not found.`}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl p-6">
      {back}

      <header className="rounded-3xl border border-(--color-border) bg-(--color-surface) p-6 shadow-xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-(--color-primary-action)">
          {course.courseCode}
        </p>
        <h1 className="text-2xl font-bold text-(--color-text)">{course.courseName}</h1>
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
        className="mt-6 flex gap-1 overflow-x-auto rounded-xl border border-(--color-border) bg-(--color-surface) p-1"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setParams(id === "students" ? {} : { tab: id }, { replace: true })}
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

      <div className="mt-4">
        {tab === "students" && <StudentsTab course={course} />}
        {tab === "assignments" && <AssignmentsTab course={course} />}
        {tab === "submissions" && <ComingSoon title="Submissions" />}
        {tab === "grades" && <ComingSoon title="Grades" />}
      </div>
    </div>
  );
}