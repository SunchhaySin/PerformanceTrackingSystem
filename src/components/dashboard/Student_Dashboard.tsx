import { useEffect, useState } from "react";
import Modal from "../modal";
import EnrollCourse from "../dialogs/course/enroll_course";
import { useStudent } from "../../store/students/course_store";
import { BookOpen } from "lucide-react";
import Confirm from "../dialogs/action_modal";

export default function StudentDashboard() {
  const [isEnrollCourse, setIsEnrollCourse] = useState(false);
  const [confirmUnenrollId, setConfirmUnenrollId] = useState<string | null>(
    null,
  );
  const [unenrollingId, setUnenrollingId] = useState<string | null>(null);
  const {
    courses,
    availableCourses,
    loading,
    error,
    availableLoading,
    availableError,
    load,
    loadAvailable,
    add,
  } = useStudent();

  useEffect(() => {
    load();
    loadAvailable();
  }, [load, loadAvailable]);

  async function handleEnroll(courseId: string) {
    const res = await fetch("/api/course/enroll_course", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ courseId }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error ?? "Could not enroll in course");
    }

    add(data.course);

    await loadAvailable();
  }

  async function handleUnenroll(courseId: string) {
    setUnenrollingId(courseId);

    try {
      const res = await fetch("/api/course/unenroll_course", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ courseId }),
      });

      const responseText = await res.text();

      console.log("Unenroll response:", {
        status: res.status,
        body: responseText,
      });

      let data;
      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(`Invalid API response (HTTP ${res.status})`);
      }

      if (!res.ok) {
        throw new Error(data.error ?? "Could not unenroll from course");
      }

      await load();
      await loadAvailable();
    } catch (error) {
      console.error("Unenroll error:", error);
      alert(error instanceof Error ? error.message : "Could not unenroll");
      throw error;
    } finally {
      setUnenrollingId(null);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center gap-10 bg-gradient-to-b from-(--color-primary-subtle) to-(--color-background) px-4 py-10 sm:py-16">
      <section className="max-w-3xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-(--color-text) sm:text-4xl">
          Get started by enrolling yourself to a course
        </h1>

        <p className="mt-3 text-(--color-text-muted)">
          By enrolling in a course, you will be able to interact with the
          instructor assigned to teach it. Course information will be refreshed
          as new courses become available.
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setIsEnrollCourse(true)}
            className="h-11 rounded-lg bg-(--color-primary) px-6 font-medium text-(--color-on-primary) hover:bg-(--color-primary-hover)"
          >
            Enroll Course
          </button>
        </div>
      </section>

      <section className="flex w-full max-w-3xl flex-[0_1_auto] flex-col rounded-3xl border border-(--color-border) bg-(--color-surface) p-5 shadow-xl sm:p-6">
        <div className="mb-5 shrink-0">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-(--color-primary-action)">
            My Enrolled Courses
          </h2>
          <p className="text-sm text-(--color-text-muted)">
            Courses you are currently enrolled in
          </p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex flex-1 items-center justify-center py-12">
              <p className="text-sm text-(--color-text-muted)">
                Loading your courses...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-1 items-center justify-center py-12">
              <p className="text-sm text-(--color-status-missing)">{error}</p>
            </div>
          ) : courses.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-(--color-primary-subtle)">
                <BookOpen className="size-7 text-(--color-primary-action)" />
              </div>

              <div>
                <h3 className="font-semibold text-(--color-text)">
                  No enrolled courses yet
                </h3>
                <p className="mt-1 max-w-sm text-sm text-(--color-text-muted)">
                  You haven't enrolled in any courses. Browse the available
                  courses to get started.
                </p>
              </div>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {courses.map((course) => (
                <li
                  key={course.id}
                  className="flex flex-col gap-3 rounded-xl border border-(--color-border) p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-(--color-primary-action)">
                      {course.courseCode}
                    </p>

                    <h3 className="mt-1 font-semibold text-(--color-text)">
                      {course.courseName}
                    </h3>

                    <p className="mt-1 text-sm text-(--color-text-muted)">
                      {course.faculty} · {course.major}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <p className="mt-2 text-xs text-(--color-text-muted)">
                      <b>Instructor:</b> {course.instructor.firstName}{" "}
                      {course.instructor.lastName}
                    </p>
                    <div className="flex gap-2 items-center">
                      <button
                        type="button"
                        // onClick={() => handleUnenroll(course.id)}
                        onClick={() => setConfirmUnenrollId(course.id)}
                        disabled={unenrollingId === course.id}
                        className="rounded-lg border border-(--color-status-missing)/30 px-3 py-1.5 text-xs font-medium text-(--color-status-missing) transition-colors hover:bg-(--color-status-missing)/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {unenrollingId === course.id
                          ? "Unenrolling..."
                          : "Unenroll"}
                      </button>
                      <span className="w-fit shrink-0 rounded-full bg-(--color-primary-subtle) px-3 py-1 text-xs font-medium text-(--color-primary-action)">
                        Enrolled
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {isEnrollCourse && (
        <Modal onClose={() => setIsEnrollCourse(false)}>
          <EnrollCourse
            courses={availableCourses}
            enrolledCourses={courses}
            loading={loading}
            error={error}
            onEnroll={handleEnroll}
            onClose={() => setIsEnrollCourse(false)}
          />
        </Modal>
      )}

      {confirmUnenrollId && (
        <Modal onClose={() => setConfirmUnenrollId(null)}>
          <Confirm
            type="unenroll"
            role="student"
            isLoading={unenrollingId === confirmUnenrollId}
            message="Are you sure you want to unenroll from this course?"
            onClose={() => setConfirmUnenrollId(null)}
            onAction={async () => {
              await handleUnenroll(confirmUnenrollId);
              setConfirmUnenrollId(null);
            }}
          />
        </Modal>
      )}
    </div>
  );
}
