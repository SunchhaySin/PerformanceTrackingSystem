import type { VercelRequest, VercelResponse } from "@vercel/node";
import bcrypt from "bcryptjs";
// import jwt from "jsonwebtoken";
import { transaction } from "../../../utils/db.ts";
import { randomUUID } from "node:crypto";

export default async function registerInstructor(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

  const b = req.body;

  const required = ["firstName", "lastName", "email", "password", "faculty", "title"];
  const missing = required.find((field) => !b[field] || !String(b[field]).trim());
  if (missing) return res.status(400).json({ error: `Please fill in: ${missing}` });

  if (b.password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters" });
  }

  if (!b.email.includes("@")) return res.status(400).json({ error: "Please enter a valid email" });

//   const code = String(b.inviteCode).trim().toUpperCase();

  try {
    const hash = await bcrypt.hash(b.password, 10);
    const instructorId = randomUUID();

    await transaction(async (tx) => {
      // 1. claim the invite code first (only works if it exists, is unused and not expired)
    //   const claim: any = await tx.execute(
    //     `UPDATE invite_code SET used_by = 0, used_at = UTC_TIMESTAMP()
    //      WHERE code = ? AND used_by IS NULL AND expires_at > UTC_TIMESTAMP()`,
    //     [code],
    //     { fullResult: true }
    //   );
    //   if (Number(claim.rowsAffected) !== 1) throw new Error("INVALID_CODE");

      // 2. create the user and the profile
        await tx.execute(
        "INSERT INTO users (id, role, first_name, last_name, email, password_hash) VALUES (?, 'instructor', ?, ?, ?, ?)",
        [instructorId   , b.firstName.trim(), b.lastName.trim(), b.email.trim().toLowerCase(), hash],
      );

      await tx.execute(
        "INSERT INTO instructor_profiles (instructor_id, faculty, title) VALUES (?, ?, ?)",
        [instructorId, b.faculty, b.title.trim()]
      );

      // 3. record who used the code
    //   await tx.execute("UPDATE invite_code SET used_by = ? WHERE code = ?", [instructorId, code]);
    });

    // const token = jwt.sign({ instructorId, role: "instructor" }, process.env.JWT_SECRET!, { expiresIn: "8h" });
    res.status(201).json({ message: "Your account has been successfully registered, Please Log In to continue!"});
  } catch (e: any) {
    if (e.message === "INVALID_CODE") {
      return res.status(403).json({ error: "Invalid, expired or already used invite code" });
    }
    if (String(e.message).toLowerCase().includes("duplicate entry")) {
      return res.status(409).json({ error: "That email is already registered" });
    }
    console.error(e);
    res.status(500).json({ error: "Could not create profile" });
  }
}