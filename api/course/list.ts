import { withAuth } from "../../utils/auth.js";
import { query } from "../../utils/db.js";

export default withAuth(async (req, res, user) => {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const courses = await query(
      `SELECT
          c.id,
          c.course_code AS courseCode,
          c.course_name AS courseName,
          c.faculty,
          c.major,
          c.num_seats AS numSeats,

          (SELECT COUNT(*)
           FROM enrolled_courses e
           WHERE e.course_id = c.id) AS numEnrolled,

          EXISTS (
            SELECT 1
            FROM enrolled_courses e
            WHERE e.course_id = c.id
              AND e.student_id = ?
          ) AS isEnrolled,

          u.id AS instructorId,
          u.first_name AS instructorFirstName,
          u.last_name AS instructorLastName,
          u.email AS instructorEmail,
          ip.title AS instructorTitle

       FROM courses c
       JOIN users u ON u.id = c.instructor_id
       LEFT JOIN instructor_profiles ip
         ON ip.instructor_id = u.id

       ORDER BY c.course_code`,
      [user.userId]
    );

    const result = courses.map((c: any) => ({
      id: c.id,
      courseCode: c.courseCode,
      courseName: c.courseName,
      faculty: c.faculty,
      major: c.major,
      numSeats: Number(c.numSeats),
      numEnrolled: Number(c.numEnrolled),
      availableSeats: Number(c.numSeats) - Number(c.numEnrolled),
      isEnrolled: Boolean(c.isEnrolled),

      instructor: {
        id: c.instructorId,
        firstName: c.instructorFirstName,
        lastName: c.instructorLastName,
        email: c.instructorEmail,
        title: c.instructorTitle,
      },
    }));

    return res.status(200).json({ courses: result });

  } catch (error) {
    console.error("Available courses error:", error);

    return res.status(500).json({
      error: "Could not load available courses",
    });
  }
}, ["student"]);
