import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Course } from "../../types/course";

type CourseState = {
  courses: Course[];
  loading: boolean;
  error: string;
  load: () => Promise<void>;
  add: (course: Course) => void;
  reset: () => void;
};

const byCode = (a: Course, b: Course) =>
  a.courseCode.localeCompare(b.courseCode);

export const useCourses = create<CourseState>()(
  persist(
    (set) => ({
      courses: [],
      loading: false,
      error: "",

      async load() {
        set({ loading: true, error: "" });
        try {
          const res = await fetch("/api/course?action=list", {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          });
          if (!res.ok) throw new Error("Could not load courses");
          const { courses } = await res.json();
          set({ courses: (courses as Course[]).sort(byCode) });
        } catch (e) {
          // the cached list stays on screen; only the error is reported
          set({
            error: e instanceof Error ? e.message : "Something went wrong",
          });
        } finally {
          set({ loading: false });
        }
      },
      add: (course) =>
        set((s) => ({
          courses: [...s.courses.filter((c) => c.id !== course.id), course],
        })),

      reset: () => {
        set({ courses: [], loading: false, error: "" });
        useCourses.persist.clearStorage();
      },
    }),
    {
      name: "course-cache",
      partialize: (s) => ({ courses: s.courses }),
    },
  ),
);
