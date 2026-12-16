import { withAuth } from "../../utils/auth.js";
import { transaction } from "../../utils/db.js";

export default withAuth(
  async (req, res, user) => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Use POST" });
    }

    const courseId = String(req.body?.courseId ?? "").trim();

    if (!courseId) {
      return res.status(400).json({
        error: "Please provide a course ID",
      });
    }

    try {
      await transaction(async (tx) => {
        // Lock the course row
        const courseRows = (await tx.execute(
          `SELECT id
         FROM courses
         WHERE id = ?
         FOR UPDATE`,
          [courseId],
        )) as any[];

        if (courseRows.length === 0) {
          throw Object.assign(new Error("Course not found"), {
            statusCode: 404,
          });
        }

        // Update enrollment status
        const result = await tx.execute(
          `UPDATE enrolled_courses
         SET status = 'dropped'
         WHERE student_id = ?
           AND course_id = ?
           AND status = 'enrolled'`,
          [user.userId, courseId],
        );

        if (result.affectedRows === 0) {
          throw Object.assign(
            new Error("You are not enrolled in this course"),
            { statusCode: 404 },
          );
        }

        // Decrease the course enrollment count
        await tx.execute(
          `UPDATE courses
           SET num_enrolled = CASE
            WHEN num_enrolled > 0 THEN num_enrolled - 1
            ELSE 0
           END
           WHERE id = ?`,
          [courseId],
        );
      });

      return res.status(200).json({
        message: "Successfully unenrolled from course",
      });
    } catch (e: any) {
      if (e.statusCode) {
        return res.status(e.statusCode).json({
          error: e.message,
        });
      }

      console.error(e);

      return res.status(500).json({
        error: "Could not unenroll from course",
      });
    }
  },
  ["student"],
);
