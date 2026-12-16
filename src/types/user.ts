export type Role = "student" | "instructor";

export type User = {
  id: string;          // UUID
  role: Role;
  firstName: string;
  lastName: string;
  email: string;
};

// handy helper for anything that only needs part of it
export type UserSummary = Pick<User, "firstName" | "lastName" | "role">;