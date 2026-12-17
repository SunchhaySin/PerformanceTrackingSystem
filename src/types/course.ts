export type CourseStudent = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  faculty: string | null;
  major: string | null;
  division: string | null;
  enrolledAt: string;
  status: "enrolled" | "dropped";
};

export type Course = {
  id: string;
  courseCode: string;
  courseName: string;
  faculty: string;
  major: string;
  numSeats: number;
  numEnrolled: number;
  status?: "enrolled" | "dropped"; 
  instructor: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    title: string | null;
  };
  students: CourseStudent[];
};