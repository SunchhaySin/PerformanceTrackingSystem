import { create } from "zustand";
import type { StudentAssignment } from "../../types/assignments";

type State = {
  courseCode: string;
  assignments: StudentAssignment[];
  canSubmit: boolean;
  loading: boolean;
  error: string;

  load: (courseCode: string) => Promise<void>;
  submit: (assignmentId: string, note: string) => Promise<void>;
  reset: () => void;
};

const auth = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` });

export const useStudentWork = create<State>((set, get) => ({
  courseCode: "",
  assignments: [],
  canSubmit: false,
  loading: false,
  error: "",

  async load(courseCode) {
    // opening another course: drop the old rows so they never flash on screen
    if (get().courseCode !== courseCode) {
      set({ courseCode, assignments: [], canSubmit: false });
    }
    set({ loading: true, error: "" });

    try {
      const res = await fetch(
        `/api/submission?action=mine&courseCode=${encodeURIComponent(courseCode)}`,
        { headers: auth() },
      );
      if (!res.ok) throw new Error("Could not load assignments");
      const data = await res.json();

      if (get().courseCode !== courseCode) return;     // user moved on; ignore this response
      set({ assignments: data.assignments, canSubmit: data.canSubmit });
    } catch (e) {
      if (get().courseCode === courseCode) {
        set({ error: e instanceof Error ? e.message : "Something went wrong" });
      }
    } finally {
      if (get().courseCode === courseCode) set({ loading: false });
    }
  },

  // throws on failure, so the form can show the message next to the assignment
  async submit(assignmentId, note) {
    const res = await fetch("/api/submission?action=submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...auth() },
      body: JSON.stringify({ assignmentId, note }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? "Could not submit your work");

    // update that one assignment from the response; no refetch needed
    set((s) => ({
      assignments: s.assignments.map((a) =>
        a.id === assignmentId
          ? {
              ...a,
              status: data.submission.status,
              submittedAt: data.submission.submittedAt,
              studentNote: data.submission.studentNote,
            }
          : a,
      ),
    }));
  },

  reset: () => set({ courseCode: "", assignments: [], canSubmit: false, loading: false, error: "" }),
}));