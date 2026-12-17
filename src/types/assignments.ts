export type Assignment = {
  id: string;
  courseId: string;
  instructorId: string;
  title: string;
  description: string | null;
  dueDate: string;
  maxScore: number;
  createdAt: string;
};

export type Submission = {
  id: string;
  assignment: { id: string; title: string; dueAt: string; maxScore: number };
  student: { id: string; firstName: string; lastName: string; email: string };
  submittedAt: string;
  status: "submitted" | "late";
  studentNote: string | null;
  score: number | null;
  instructorNote: string | null;
  graded: boolean;
};

export type StudentAssignment = {
  id: string;
  title: string;
  dueAt: string;
  maxScore: number;
  status: "not_submitted" | "submitted" | "late";
  submittedAt: string | null;
  studentNote: string | null;
  score: number | null;
  instructorNote: string | null;
  graded: boolean;
};