import { randomBytes } from "node:crypto";
import { withAuth } from "../../utils/auth.js";
import { query, insert} from "../../utils/db.js";

export default withAuth(async (req, res, user) => {
  // GET: list the codes this instructor created
  if (req.method === "GET") {
    const codes = await query(
      `SELECT code,
              DATE_FORMAT(expires_at, '%Y-%m-%dT%H:%i:%sZ') AS expiresAt,
              used_by IS NOT NULL AS used
       FROM invite_codes WHERE created_by = ? ORDER BY id DESC LIMIT 20`,
      [user.userId]
    );
    return res.json({ codes });
  }

  // POST: make a new code
  if (req.method === "POST") {
    // 6 random bytes -> "A1B2-C3D4-E5F6"
    const hex = randomBytes(6).toString("hex").toUpperCase();
    const code = `${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;

    await insert(
      `INSERT INTO invite_codes (code, created_by, expires_at)
       VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 DAY))`,
      [code, user.userId]
    );
    return res.status(201).json({ code });
  }

  res.status(405).json({ error: "Use GET or POST" });
}, ["instructor"]);