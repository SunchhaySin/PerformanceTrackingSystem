import type { VercelRequest, VercelResponse } from "@vercel/node";
import jwt from "jsonwebtoken";
import { query } from "../../utils/db.ts";

export default async function authMe(req: VercelRequest, res: VercelResponse) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET!,
    ) as jwt.JwtPayload;

    const userId = decoded.userId ?? decoded.studentId ?? decoded.instructorId;

    if (!userId || !["student", "instructor"].includes(decoded.role)) {
      return res.status(401).json({ error: "Invalid token" });
    }

    const users = await query(
      `SELECT id, email, role, first_name, last_name
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [userId],
    );

    const user = users[0];

    if (!user || user.role !== decoded.role) {
      return res.status(401).json({
        error: "User not found or unauthorized",
      });
    }

    return res.status(200).json({
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
    });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }

    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
