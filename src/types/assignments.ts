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
  assignmentId: string;
  studentId: string;
  studentFirstName: string;
  studentLastName: string;
  studentEmail: string;
  submittedAt: string;
  studentNote: string | null;
  score: number | null;
  instructorNote: string | null;
};
