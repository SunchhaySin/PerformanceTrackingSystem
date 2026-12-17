import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Course } from "../../types/course";

type StudentState = {
  courses: Course[];
  availableCourses: Course[];

  loading: boolean;
  error: string;

  availableLoading: boolean;
  availableError: string;

  load: () => Promise<void>;
  loadAvailable: () => Promise<void>;
  add: (course: Course) => void;
  reset: () => void;
};

const byCode = (a: Course, b: Course) =>
  a.courseCode.localeCompare(b.courseCode);

export const useStudent = create<StudentState>()(
  persist(
    (set) => ({
      courses: [],
      availableCourses: [],

      loading: false,
      error: "",

      availableLoading: false,
      availableError: "",

      // Load the student's enrolled courses
      async load() {
        set({ loading: true, error: "" });

        try {
          const res = await fetch("/api/course?action=list", {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          });

          if (!res.ok) throw new Error("Could not load enrolled courses");

          const { courses } = await res.json();

          set({
            courses: (courses as Course[]).sort(byCode),
          });
        } catch (e) {
          set({
            error: e instanceof Error
              ? e.message
              : "Something went wrong",
          });
        } finally {
          set({ loading: false });
        }
      },

      // Load all available courses
      async loadAvailable() {
        set({ availableLoading: true, availableError: "" });

        try {
          const res = await fetch("/api/course?action=available", {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          });

          if (!res.ok) throw new Error("Could not load available courses");

          const { courses } = await res.json();

          set({
            availableCourses: (courses as Course[]).sort(byCode),
          });
        } catch (e) {
          set({
            availableError: e instanceof Error
              ? e.message
              : "Something went wrong",
          });
        } finally {
          set({ availableLoading: false });
        }
      },

      // Add a successfully enrolled course
      add: (course) =>
        set((s) => ({
          courses: [
            ...s.courses.filter((c) => c.id !== course.id),
            course,
          ].sort(byCode),
        })),

      // Clear student data
      reset: () => {
        set({
          courses: [],
          availableCourses: [],
          loading: false,
          error: "",
          availableLoading: false,
          availableError: "",
        });

        useStudent.persist.clearStorage();
      },
    }),
    {
      name: "student-cache",
      partialize: (s) => ({
        courses: s.courses,
        availableCourses: s.availableCourses,
      }),
    }
  )
);
