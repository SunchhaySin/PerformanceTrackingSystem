import { withAuth } from "../../utils/auth.js";
import { query } from "../../utils/db.js";

export default withAuth(
  async (req, res, user) => {
    if (req.method !== "GET") {
      return res.status(405).json({ error: "Use GET" });
    }

    const courseId = String(req.query.courseId ?? "").trim();

    if (!courseId) {
      return res.status(400).json({
        error: "Please provide a course ID",
      });
    }

    try {
      // Verify that the user has access to this course
      let accessRows: any[];

      if (user.role === "instructor") {
        accessRows = await query(
          `SELECT id
           FROM courses
           WHERE id = ?
             AND instructor_id = ?`,
          [courseId, user.userId]
        );
      } else {
        accessRows = await query(
          `SELECT c.id
           FROM courses c
           JOIN enrolled_courses e ON e.course_id = c.id
           WHERE c.id = ?
             AND e.student_id = ?
             AND e.status = 'enrolled'`,
          [courseId, user.userId]
        );
      }

      if (accessRows.length === 0) {
        return res.status(403).json({
          error: "You do not have access to this course",
        });
      }

      // Retrieve assignments
      const assignments = await query(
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
         WHERE course_id = ?
         ORDER BY due_date ASC`,
        [courseId]
      );

      return res.status(200).json({
        assignments: assignments.map((a: any) => ({
          ...a,
          maxScore: Number(a.maxScore),
        })),
      });
    } catch (e) {
      console.error(e);

      return res.status(500).json({
        error: "Could not load assignments",
      });
    }
  },
  ["student", "instructor"]
);
