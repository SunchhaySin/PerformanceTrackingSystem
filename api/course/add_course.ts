import { withAuth } from "../../utils/auth.js";
import { query } from "../../utils/db.js";

export default withAuth(async (req, res, user) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

  const b = req.body ?? {};

  const required = ["courseCode", "courseName", "faculty", "major", "numSeats"];
  const missing = required.find(
    (field) => !b[field] || !String(b[field]).trim(),
  );
  if (missing)
    return res.status(400).json({ error: `Please fill in: ${missing}` });

  const seats = Number(b.numSeats);
  if (!Number.isInteger(seats) || seats < 1 || seats > 1000) {
    return res
      .status(400)
      .json({ error: "Seats must be a whole number between 1 and 1000" });
  }

  const courseCode = String(b.courseCode).trim().toUpperCase();
  const courseName = String(b.courseName).trim();
  if (courseCode.length > 20 || courseName.length > 150) {
    return res.status(400).json({ error: "Course code or name is too long" });
  }

  try {
    // 1. insert (returns no rows; id and num_enrolled come from the table defaults)
    await query(
      `INSERT INTO courses (course_code, course_name, faculty, major, instructor_id, num_seats)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [courseCode, courseName, b.faculty, b.major, user.userId, seats],
    );

    // 2. read the new row back, with the instructor's details
    const rows = await query(
      `SELECT c.id,
              c.course_code AS courseCode,
              c.course_name AS courseName,
              c.faculty,
              c.major,
              c.num_seats AS numSeats,
              u.id AS instructorId,
              u.first_name AS instructorFirstName,
              u.last_name AS instructorLastName,
              u.email AS instructorEmail
       FROM courses c
       JOIN users u ON u.id = c.instructor_id
       WHERE c.course_code = ?`,
      [courseCode],
    );

    const c = rows[0];
    if (!c) return res.status(201).json({ created: true });

    res.status(201).json({
      course: {
        id: c.id,
        courseCode: c.courseCode,
        courseName: c.courseName,
        faculty: c.faculty,
        major: c.major,
        numSeats: Number(c.numSeats),
        numEnrolled: 0,
        instructor: {
          id: c.instructorId,
          firstName: c.instructorFirstName,
          lastName: c.instructorLastName,
          email: c.instructorEmail,
        },
        students: [],
      },
    });
  } catch (e: any) {
    if (String(e.message).toLowerCase().includes("duplicate entry")) {
      return res.status(409).json({ error: "That course code already exists" });
    }
    console.error(e);
    res.status(500).json({ error: "Could not add course" });
  }
}, ["instructor"]);
