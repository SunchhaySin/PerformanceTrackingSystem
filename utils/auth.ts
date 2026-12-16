import jwt from "jsonwebtoken";
import type { VercelRequest, VercelResponse } from "@vercel/node";

type Role = "student" | "instructor";

export function withAuth(
  handler: (req: VercelRequest, res: VercelResponse, user: any) => any,
  roles: Role[]
) {
  return async (req: VercelRequest, res: VercelResponse) => {
    let user: any;

    try {
      const token = (req.headers.authorization || "").replace("Bearer ", "");
      user = jwt.verify(token, process.env.JWT_SECRET!);
    } catch {
      return res.status(401).json({ error: "Please log in" });
    }

    if (!roles.includes(user.role)) {
      return res.status(403).json({ error: "Not allowed" });
    }

    return handler(req, res, user); 
  };
}