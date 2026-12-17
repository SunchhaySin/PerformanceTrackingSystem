import type { User } from "../../types/user";
import { useState, useEffect } from "react";
import Modal from "../modal";
import { Link } from "react-router-dom";
import CreateCourse from "../dialogs/course/create_course";
import type { Course } from "../../types/course";
import { useCourses } from "../../store/instructor/course_store";

type InstructorDashboardProps = {
  user: User | null;
};

export default function InstructorDashboard({
  user,
}: InstructorDashboardProps) {
  if (!user) return null;
  const [isAddCourse, setIsAddCourse] = useState(false);

  const courses = useCourses((s) => s.courses);
  const loading = useCourses((s) => s.loading);
  const error = useCourses((s) => s.error);
  const load = useCourses((s) => s.load);
  const add = useCourses((s) => s.add);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  function handleCourseCreated(course: Course) {
    if (course) add(course);
    else load();
    setIsAddCourse(false);
  }

  if (!user) return null;

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center gap-10 overflow-hidden bg-linear-to-b from-(--color-primary-subtle) to-(--color-background) px-4 py-10 sm:py-16">
      <section className="max-w-3xl text-center">
        <h1 className="text-2xl font-bold tracking-tight text-(--color-text) sm:text-4xl">
          Welcome, {user.firstName}
        </h1>
        <p className="mt-3 text-(--color-text-muted)">
          Create a course or join an existing one to monitor student progress,
          assign coursework, and give feedback to your students.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setIsAddCourse(true)}
            className="h-11 rounded-lg bg-(--color-primary-action) px-6 font-medium text-(--color-on-primary) hover:bg-(--color-primary-hover)"
          >
            Add course
          </button>
        </div>
      </section>

      <section className="flex min-h-0 w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-(--color-border) bg-(--color-surface) p-5 shadow-xl sm:p-6">
        <div className="mb-3 flex shrink-0 items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-(--color-primary-action)">
            Your courses
          </h2>
          <hr className="text-(--color-border)" />
          {loading && (
            <span className="text-xs text-(--color-text-muted)">
              Refreshing…
            </span>
          )}
        </div>

        {error && (
          <p className="mb-2 shrink-0 text-sm text-(--color-status-missing)">
            {error}
          </p>
        )}

        <div className="min-h-0 flex-[0_1_auto] overflow-y-auto">
          <ul className="flex flex-col gap-2">
            {courses.length === 0 ? (
              <li className="text-sm text-(--color-text-muted)">
                No courses yet.
              </li>
            ) : (
              courses.map((c) => (
                <li key={c.id}>
                  <Link
                    to={`/courses/${encodeURIComponent(c.courseCode)}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-(--color-border) p-3 transition-colors hover:border-(--color-primary-border) hover:bg-(--color-primary-subtle)"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-(--color-text)">
                        {c.courseCode} · {c.courseName}
                      </p>
                      <p className="truncate text-sm text-(--color-text-muted)">
                        {c.faculty} / {c.major}
                      </p>
                    </div>

                    <span className="shrink-0 text-sm text-(--color-text-muted)">
                      {c.numEnrolled}/{c.numSeats} enrolled
                    </span>
                  </Link>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>

      {isAddCourse && (
        <Modal onClose={() => setIsAddCourse(false)}>
          <CreateCourse onSuccess={handleCourseCreated} />
        </Modal>
      )}
    </div>
  );
}
