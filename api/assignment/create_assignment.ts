import { randomUUID } from "crypto";
import { withAuth } from "../../utils/auth.js";
import { insert, query } from "../../utils/db.js";

export default withAuth(
  async (req, res, user) => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Use POST" });
    }

    const courseId = String(req.body?.courseId ?? "").trim();
    const title = String(req.body?.title ?? "").trim();
    const description = req.body?.description
      ? String(req.body.description).trim()
      : null;
    const dueDate = String(req.body?.dueDate ?? "").trim();
    const maxScore = Number(req.body?.maxScore);

    if (!courseId || !title || !dueDate || req.body?.maxScore == null) {
      return res.status(400).json({
        error: "Please provide all required assignment details",
      });
    }

    if (title.length > 200) {
      return res.status(400).json({
        error: "Assignment title cannot exceed 200 characters",
      });
    }

    if (description && description.length > 65535) {
      return res.status(400).json({
        error: "Assignment description is too long",
      });
    }

    if (!Number.isFinite(maxScore) || maxScore <= 0 || maxScore > 999.99) {
      return res.status(400).json({
        error: "Maximum score must be between 0.01 and 999.99",
      });
    }

    const parsedDate = new Date(dueDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        error: "Please provide a valid due date",
      });
    }

    try {
      // Verify course ownership
      const courses = await query(
        `SELECT id
         FROM courses
         WHERE id = ?
           AND instructor_id = ?`,
        [courseId, user.userId],
      );

      if (courses.length === 0) {
        return res.status(403).json({
          error: "You do not own this course",
        });
      }

      const assignmentId = randomUUID();

      // Insert assignment
      await insert(
        `INSERT INTO assignments (
           id,
           course_id,
           instructor_id,
           title,
           description,
           due_date,
           max_score
         )
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          assignmentId,
          courseId,
          user.userId,
          title,
          description,
          parsedDate.toISOString().slice(0, 19).replace("T", " "),
          maxScore,
        ],
      );

      // Retrieve the created assignment
      const rows = await query(
        `SELECT
           id,
           course_id AS courseId,
           instructor_id AS instructorId,
           title,
           description,
           DATE_FORMAT(
             due_date,
             '%Y-%m-%dT%H:%i:%sZ'
           ) AS dueDate,
           max_score AS maxScore,
           DATE_FORMAT(
             created_at,
             '%Y-%m-%dT%H:%i:%sZ'
           ) AS createdAt
         FROM assignments
         WHERE id = ?`,
        [assignmentId],
      );

      if (rows.length === 0) {
        throw new Error("Assignment was created but could not be retrieved");
      }

      const assignment = {
        ...rows[0],
        maxScore: Number(rows[0].maxScore),
      };

      return res.status(201).json({
        message: "Assignment created successfully",
        assignment,
      });
    } catch (e) {
      console.error(e);

      return res.status(500).json({
        error: "Could not create assignment",
      });
    }
  },
  ["instructor"],
);
