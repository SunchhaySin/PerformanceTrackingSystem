import { create } from "zustand";
import type { Submission } from "../../types/assignments";

type SubmissionState = {
  courseCode: string;            // which course the list belongs to
  submissions: Submission[];
  loading: boolean;
  error: string;

  load: (courseCode: string) => Promise<void>;
  update: (submission: Submission) => void;
  reset: () => void;
};

export const useSubmissions = create<SubmissionState>((set, get) => ({
  courseCode: "",
  submissions: [],
  loading: false,
  error: "",

  async load(courseCode) {
    // opening a different course: drop the old course's rows so they never flash on screen
    if (get().courseCode !== courseCode) {
      set({ courseCode, submissions: [] });
    }

    set({ loading: true, error: "" });

    try {
      const res = await fetch(
        `/api/submission?action=list&courseCode=${encodeURIComponent(courseCode)}`,
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } },
      );

      if (!res.ok) throw new Error("Could not load submissions");

      const { submissions } = await res.json();

      // the user may have moved to another course while this request was running
      if (get().courseCode !== courseCode) return;

      set({ submissions });
    } catch (e) {
      if (get().courseCode === courseCode) {
        set({ error: e instanceof Error ? e.message : "Something went wrong" });
      }
    } finally {
      if (get().courseCode === courseCode) set({ loading: false });
    }
  },

  // replace one submission after it was graded
  update: (submission) =>
    set((s) => ({
      submissions: s.submissions.map((x) => (x.id === submission.id ? submission : x)),
    })),

  reset: () => set({ courseCode: "", submissions: [], loading: false, error: "" }),
}));