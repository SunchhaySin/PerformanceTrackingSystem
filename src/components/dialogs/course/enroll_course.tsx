import { useState } from "react";
import {
  BookOpen,
  Building2,
  GraduationCap,
  Users,
  CheckCircle2,
  CircleAlert,
  UserPlus,
} from "lucide-react";
import type { Course } from "../../../types/course";

interface EnrollCourseProps {
  courses: Course[];
  enrolledCourses: Course[];
  loading: boolean;
  error: string;
  onEnroll: (courseId: string) => Promise<void>;
  onClose: () => void;
}

export default function EnrollCourse({
  courses,
  enrolledCourses,
  loading,
  error,
  onEnroll,
  onClose,
}: EnrollCourseProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [enrollError, setEnrollError] = useState("");

  async function handleEnroll(courseId: string) {
    setEnrollError("");
    setLoadingId(courseId);

    try {
      await onEnroll(courseId);
    } catch (err) {
      setEnrollError(
        err instanceof Error ? err.message : "Could not enroll in course"
      );
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col gap-5 overflow-hidden rounded-2xl border border-(--color-border) bg-(--color-surface) p-6 shadow-xl sm:p-8">
      <div className="shrink-0">
        <h1 className="text-2xl font-semibold text-(--color-primary-action)">
          Course enrollment
        </h1>
        <p className="text-sm text-(--color-text-muted)">
          Browse courses and enroll in available classes
        </p>
      </div>

      <div className="flex min-h-0 flex-col gap-3 overflow-y-auto pr-1">
        {loading ? (
          <p className="py-12 text-center text-sm text-(--color-text-muted)">
            Loading courses...
          </p>
        ) : courses.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
            <BookOpen className="size-10 text-(--color-text-muted)" />
            <p className="font-medium text-(--color-text)">
              No courses available
            </p>
          </div>
        ) : (
          courses.map((course) => {
            const isFull = course.numEnrolled >= course.numSeats;
            const isLoading = loadingId === course.id;
            const isEnrolled = enrolledCourses.some(
              (enrolledCourse) => enrolledCourse.id === course.id
            );

            return (
              <div
                key={course.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-(--color-border) p-4"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <p className="text-xs font-semibold text-(--color-primary-action)">
                      {course.courseCode}
                    </p>
                    <h2 className="font-semibold text-(--color-text)">
                      {course.courseName}
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-(--color-text-muted)">
                    <span className="flex items-center gap-1">
                      <Building2 className="size-3.5" />
                      {course.faculty}
                    </span>
                    <span className="flex items-center gap-1">
                      <GraduationCap className="size-3.5" />
                      {course.major}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-xs text-(--color-text-muted)">
                    <Users className="size-3.5" />
                    {course.numEnrolled} / {course.numSeats} students
                  </div>
                </div>

                <div className="flex w-28 shrink-0 flex-col items-end gap-2">
                  {isEnrolled ? (
                    <span className="flex items-center gap-1 text-xs font-medium text-(--color-status-success)">
                      <CheckCircle2 className="size-4" />
                      Enrolled
                    </span>
                  ) : isFull ? (
                    <span className="flex items-center gap-1 text-xs font-medium text-(--color-status-missing)">
                      <CircleAlert className="size-4" />
                      Full
                    </span>
                  ) : (
                    <>
                      <span className="text-xs text-(--color-text-muted)">
                        {course.numSeats - course.numEnrolled} seats left
                      </span>
                      <button
                        type="button"
                        disabled={isLoading || loadingId !== null}
                        onClick={() => handleEnroll(course.id)}
                        className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-(--color-primary-action) px-2 text-xs font-medium text-(--color-on-primary) hover:bg-(--color-primary-hover) disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <UserPlus className="size-3.5" />
                        {isLoading ? "Enrolling…" : "Enroll"}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {(error || enrollError) && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-(--color-status-missing-bg) px-3 py-2 text-sm text-(--color-status-missing)"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          {enrollError || error}
        </p>
      )}

      <button
        type="button"
        onClick={onClose}
        className="h-11 shrink-0 rounded-lg border border-(--color-border) font-medium text-(--color-text) hover:bg-(--color-background)"
      >
        Close
      </button>
    </div>
  );
}