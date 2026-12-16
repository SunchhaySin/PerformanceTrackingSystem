import type { VercelRequest, VercelResponse } from "@vercel/node";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { conn, query } from "../../utils/db.ts";

export default async function loginInstructor(
  req: VercelRequest,
  res: VercelResponse,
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
      error: "Please enter your email and password",
    });
  }

  try {
    const users = await query(
      `SELECT id, email, role, password_hash
   FROM users
   WHERE role = 'instructor' AND email = ?
   LIMIT 1`,
      [identifier.trim().toLowerCase()],
    );

    const user = users[0];
    if (!user) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    const ok = await bcrypt.compare(password, user.password_hash);

    if (!ok) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      { userId: user.id, role: "instructor" },
      process.env.JWT_SECRET!,
      { expiresIn: "8h" },
    );

    return res.status(200).json({
      token,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    console.error("Instructor login error:", error);

    return res.status(500).json({
      error: "Login failed, please try again",
    });
  }
}
