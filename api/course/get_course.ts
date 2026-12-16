import { withAuth } from "../../utils/auth.js";
import { query } from "../../utils/db.js";

export default withAuth(async (_req, res, user) => {

  const isInstructor = user.role === "instructor";

  try {
    // 1. the courses, each with its instructor
    const courses = await query(
      `SELECT c.id,
              c.course_code AS courseCode,
              c.course_name AS courseName,
              c.faculty,
              c.major,
              c.num_seats AS numSeats,
              (SELECT COUNT(*) FROM enrolled_courses e WHERE e.course_id = c.id) AS numEnrolled,
              u.id AS instructorId,
              u.first_name AS instructorFirstName,
              u.last_name AS instructorLastName,
              u.email AS instructorEmail,
              ip.title AS instructorTitle
       FROM courses c
       JOIN users u ON u.id = c.instructor_id
       LEFT JOIN instructor_profiles ip ON ip.instructor_id = u.id
       WHERE ${
         isInstructor
           ? "c.instructor_id = ?"
           : "c.id IN (SELECT course_id FROM enrolled_courses WHERE student_id = ?)"
       }
       ORDER BY c.course_code`,
      [user.userId]
    );

    // 2. the enrolled students (instructors only), fetched in one query
    const studentsByCourse: Record<string, any[]> = {};

    if (isInstructor && courses.length > 0) {
      const ids = courses.map((c: any) => c.id);
      const marks = ids.map(() => "?").join(",");

      const students = await query(
        `SELECT e.course_id AS courseId,
                u.id,
                u.first_name AS firstName,
                u.last_name AS lastName,
                u.email,
                sp.faculty,
                sp.major,
                sp.division,
                DATE_FORMAT(e.enrolled_at, '%Y-%m-%dT%H:%i:%sZ') AS enrolledAt
         FROM enrolled_courses e
         JOIN users u ON u.id = e.student_id
         LEFT JOIN student_profiles sp ON sp.student_id = u.id
         WHERE e.course_id IN (${marks})
         ORDER BY u.last_name, u.first_name`,
        ids
      );

      for (const s of students) {
        const { courseId, ...student } = s;
        (studentsByCourse[courseId] ??= []).push(student);
      }
    }

    // 3. shape the response
    const result = courses.map((c: any) => ({
      id: c.id,
      courseCode: c.courseCode,
      courseName: c.courseName,
      faculty: c.faculty,
      major: c.major,
      numSeats: Number(c.numSeats),
      numEnrolled: Number(c.numEnrolled),
      instructor: {
        id: c.instructorId,
        firstName: c.instructorFirstName,
        lastName: c.instructorLastName,
        email: c.instructorEmail,
        title: c.instructorTitle,
      },
      students: studentsByCourse[c.id] ?? [],
    }));

    res.json({ courses: result });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Could not load courses" });
  }
}, ["student", "instructor"]);