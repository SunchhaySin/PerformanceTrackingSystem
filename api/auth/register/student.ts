import type { VercelRequest, VercelResponse } from "@vercel/node";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { transaction } from "../../../utils/db.js";
import { randomUUID } from "node:crypto";

export default async function registerStudent(
  req: VercelRequest,
  res: VercelResponse,
) {

  const b = req.body;
  const required = [
    "firstName",
    "lastName",
    "email",
    "password",
    "dob",
    "nationality",
    "studentId",
    "faculty",
    "major",
    "academicYear",
  ];
  const missing = required.find(
    (field) => !b[field] || !String(b[field]).trim(),
  );
  if (missing) {
    return res.status(400).json({ error: `Please fill in: ${missing}` });
  }

  if (b.password.length < 8) {
    return res
      .status(400)
      .json({ error: "Password must be at least 8 characters" });
  }

  if (!b.email.includes("@")) return res.status(400).json({ error: "Please enter a valid email" });

  try {
    const hash = await bcrypt.hash(b.password, 10);
    const studentId = randomUUID(); 

    await transaction(async (tx) => {
      await tx.execute(
        "INSERT INTO users (id, role, first_name, last_name, email, password_hash) VALUES (?, 'student', ?, ?, ?, ?)",
        [studentId, b.firstName.trim(), b.lastName.trim(), b.email.trim().toLowerCase(), hash],
      );

      await tx.execute(
        `INSERT INTO student_profiles
          (student_id, date_of_birth, gender, nationality, phone, faculty, major, division, academic_year, year_enrolled)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          studentId,
          b.dob,
          b.gender || null,
          b.nationality.trim(),
          b.phone || null,
          b.faculty,
          b.major,
          b.division,
          b.academicYear,
          b.yearEnrolled,
        ]
      );
    });

    const token = jwt.sign(
      { studentId, role: "student" },
      process.env.JWT_SECRET!,
      { expiresIn: "8h" },
    );
    res.status(201).json({ token });
  } catch (e) {
    console.error(e);
    res
      .status(400)
      .json({ error: "Email or student ID is already registered" });
  }
}
