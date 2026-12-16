import { create } from "zustand";
import type { Assignment } from "../../types/assignments";

type AssignmentState = {
  assignments: Assignment[];
  loading: boolean;
  error: string;

  load: (courseId: string) => Promise<void>;
  add: (assignment: Assignment) => void;
  update: (assignment: Assignment) => void;
  remove: (assignmentId: string) => void;
  reset: () => void;
};

export const useAssignments = create<AssignmentState>((set) => ({
  assignments: [],
  loading: false,
  error: "",

  async load(courseId) {
    set({ loading: true, error: "" });

    try {
      const res = await fetch(
        `/api/assignment/get_assignments?courseId=${encodeURIComponent(courseId)}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (!res.ok) throw new Error("Could not load assignments");

      const { assignments } = await res.json();

      set({ assignments });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : "Something went wrong",
      });
    } finally {
      set({ loading: false });
    }
  },

  add: (assignment) =>
    set((s) => ({
      assignments: [...s.assignments, assignment],
    })),

  update: (assignment) =>
    set((s) => ({
      assignments: s.assignments.map((a) =>
        a.id === assignment.id ? assignment : a
      ),
    })),

  remove: (assignmentId) =>
    set((s) => ({
      assignments: s.assignments.filter((a) => a.id !== assignmentId),
    })),

  reset: () => set({ assignments: [], loading: false, error: "" }),
}));
