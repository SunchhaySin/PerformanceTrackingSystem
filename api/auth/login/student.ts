import type { VercelRequest, VercelResponse } from "@vercel/node";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { query } from "../../../utils/db.js";

export default async function loginStudent(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { identifier, password } = req.body ?? {};

  if (
    typeof identifier !== "string" ||
    typeof password !== "string" ||
    !identifier.trim() ||
    !password
  ) {
    return res.status(400).json({
      error: "Please enter your ID or email and password",
    });
  }

  try {
    const id = identifier.trim();

    const users = await query(
      `SELECT u.id, u.email, u.role, u.password_hash
       FROM users u
       JOIN student_profiles p ON p.student_id = u.id
       WHERE u.role = 'student'
       AND (u.email = ? OR p.student_id = ?)
       LIMIT 1`,
      [id.toLowerCase(), id]
    );

    const user = users[0];

    if (!user) {
      return res.status(401).json({
        error: "Invalid ID/email or password",
      });
    }

    const ok = await bcrypt.compare(password, user.password_hash);

    if (!ok) {
      return res.status(401).json({
        error: "Invalid ID/email or password",
      });
    }

    const token = jwt.sign(
      { userId: user.id, role: "student" },
      process.env.JWT_SECRET!,
      { expiresIn: "8h" }
    );

    return res.status(200).json({
      token,
      email: user.email,
      role: user.role,
    });

  } catch (error) {
    console.error("Student login error:", error);

    return res.status(500).json({
      error: "Login failed, please try again",
    });
  }
}
