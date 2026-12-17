import { withAuth } from "../utils/auth.js";
import { query, transaction } from "../utils/db.js";

// ==========================================
// GET ENROLLED COURSES (STUDENT / INSTRUCTOR)
// ==========================================
const getCourses = withAuth(
  async (_req, res, user) => {
    const isInstructor = user.role === "instructor";

    try {
      const courses = await query(
        `SELECT c.id,
          c.course_code AS courseCode,
          c.course_name AS courseName,
          c.faculty,
          c.major,
          c.num_seats AS numSeats,
          (SELECT COUNT(*) FROM enrolled_courses e
           WHERE e.course_id = c.id AND e.status = 'enrolled') AS numEnrolled,
          ec.status AS myStatus,
          u.id AS instructorId,
          u.first_name AS instructorFirstName,
          u.last_name AS instructorLastName,
          u.email AS instructorEmail,
          ip.title AS instructorTitle
   FROM courses c
   JOIN users u ON u.id = c.instructor_id
   LEFT JOIN instructor_profiles ip ON ip.instructor_id = u.id
   LEFT JOIN enrolled_courses ec ON ec.course_id = c.id AND ec.student_id = ?
   WHERE ${isInstructor ? "c.instructor_id = ?" : "ec.student_id = ?"}
   ORDER BY c.course_code`,
        [user.userId, user.userId],
      );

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
                sp.academic_year AS academicYear,
                e.status,
                DATE_FORMAT(e.enrolled_at, '%Y-%m-%dT%H:%i:%sZ') AS enrolledAt
         FROM enrolled_courses e
         JOIN users u ON u.id = e.student_id
         LEFT JOIN student_profiles sp ON sp.student_id = u.id
         WHERE e.course_id IN (${marks})  
         ORDER BY (e.status = 'enrolled') DESC, u.last_name, u.first_name`,
          ids,
        );

        for (const s of students) {
          const { courseId, ...student } = s;
          (studentsByCourse[courseId] ??= []).push(student);
        }
      }

      const result = courses.map((c: any) => ({
        id: c.id,
        courseCode: c.courseCode,
        courseName: c.courseName,
        faculty: c.faculty,
        major: c.major,
        numSeats: Number(c.numSeats),
        numEnrolled: Number(c.numEnrolled),
        status: c.myStatus ?? undefined, 
        instructor: {
          id: c.instructorId,
          firstName: c.instructorFirstName,
          lastName: c.instructorLastName,
          email: c.instructorEmail,
          title: c.instructorTitle,
        },
        students: studentsByCourse[c.id] ?? [],
      }));

      return res.status(200).json({ courses: result });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ error: "Could not load courses" });
    }
  },
  ["student", "instructor"],
);

// ==========================================
// GET AVAILABLE COURSES (STUDENT)
// ==========================================
const getAvailableCourses = withAuth(
  async (req, res, user) => {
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
           WHERE e.course_id = c.id AND e.status = 'enrolled') AS numEnrolled,

          EXISTS (
            SELECT 1
            FROM enrolled_courses e
            WHERE e.course_id = c.id
              AND e.student_id = ?
              AND e.status = 'enrolled'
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
        [user.userId],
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
  },
  ["student"],
);

// ==========================================
// CREATE COURSE (INSTRUCTOR)
// ==========================================
const createCourse = withAuth(
  async (req, res, user) => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Use POST" });
    }

    const b = req.body ?? {};

    const required = [
      "courseCode",
      "courseName",
      "faculty",
      "major",
      "numSeats",
    ];
    const missing = required.find(
      (field) => !b[field] || !String(b[field]).trim(),
    );

    if (missing) {
      return res.status(400).json({ error: `Please fill in: ${missing}` });
    }

    const seats = Number(b.numSeats);

    if (!Number.isInteger(seats) || seats < 1 || seats > 1000) {
      return res.status(400).json({
        error: "Seats must be a whole number between 1 and 1000",
      });
    }

    const courseCode = String(b.courseCode).trim().toUpperCase();
    const courseName = String(b.courseName).trim();

    if (courseCode.length > 20 || courseName.length > 150) {
      return res.status(400).json({ error: "Course code or name is too long" });
    }

    try {
      await query(
        `INSERT INTO courses (
        course_code, course_name, faculty, major, instructor_id, num_seats
      ) VALUES (?, ?, ?, ?, ?, ?)`,
        [courseCode, courseName, b.faculty, b.major, user.userId, seats],
      );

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
       WHERE c.course_code = ? AND c.instructor_id = ?`,
        [courseCode, user.userId],
      );

      const c = rows[0];

      if (!c) {
        return res.status(201).json({ created: true });
      }

      return res.status(201).json({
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
        return res.status(409).json({
          error: "That course code already exists",
        });
      }

      console.error(e);
      return res.status(500).json({ error: "Could not add course" });
    }
  },
  ["instructor"],
);

// ==========================================
// ENROLL COURSE (STUDENT)
// ==========================================
const enrollCourse = withAuth(
  async (req, res, user) => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Use POST" });
    }

    const courseId = String(req.body?.courseId ?? "").trim();

    if (!courseId) {
      return res.status(400).json({ error: "Please provide a course ID" });
    }

    try {
      let enrolledCourse: any;

      await transaction(async (tx) => {
        // lock the course row so two students can't take the last seat at once
        const courseRows = (await tx.execute(
          `SELECT c.id,
                  c.course_code AS courseCode,
                  c.course_name AS courseName,
                  c.faculty,
                  c.major,
                  c.num_seats AS numSeats,
                  u.id AS instructorId,
                  u.first_name AS instructorFirstName,
                  u.last_name AS instructorLastName,
                  u.email AS instructorEmail,
                  ip.title AS instructorTitle
           FROM courses c
           JOIN users u ON u.id = c.instructor_id
           LEFT JOIN instructor_profiles ip ON ip.instructor_id = u.id
           WHERE c.id = ?
           FOR UPDATE`,
          [courseId],
        )) as any[];

        const course = courseRows[0];

        if (!course) {
          throw Object.assign(new Error("Course not found"), { statusCode: 404 });
        }

        const existing = (await tx.execute(
          `SELECT id, status
           FROM enrolled_courses
           WHERE student_id = ? AND course_id = ?`,
          [user.userId, courseId],
        )) as any[];

        // only an active enrollment blocks the request; a dropped one can be reactivated
        if (existing[0]?.status === "enrolled") {
          throw Object.assign(
            new Error("You have already enrolled in this course"),
            { statusCode: 409 },
          );
        }

        const countRows = (await tx.execute(
          `SELECT COUNT(*) AS numEnrolled
           FROM enrolled_courses
           WHERE course_id = ? AND status = 'enrolled'`,
          [courseId],
        )) as any[];

        const numEnrolled = Number(countRows[0].numEnrolled);
        const numSeats = Number(course.numSeats);

        if (numEnrolled >= numSeats) {
          throw Object.assign(new Error("This course is full"), { statusCode: 409 });
        }

        if (existing.length > 0) {
          // previously dropped: reactivate the same row
          await tx.execute(
            `UPDATE enrolled_courses
             SET status = 'enrolled', enrolled_at = CURRENT_TIMESTAMP
             WHERE student_id = ? AND course_id = ?`,
            [user.userId, courseId],
          );
        } else {
          await tx.execute(
            `INSERT INTO enrolled_courses (student_id, course_id)
             VALUES (?, ?)`,
            [user.userId, courseId],
          );
        }

        enrolledCourse = {
          id: course.id,
          courseCode: course.courseCode,
          courseName: course.courseName,
          faculty: course.faculty,
          major: course.major,
          numSeats,
          numEnrolled: numEnrolled + 1,
          status: "enrolled",
          instructor: {
            id: course.instructorId,
            firstName: course.instructorFirstName,
            lastName: course.instructorLastName,
            email: course.instructorEmail,
            title: course.instructorTitle,
          },
        };
      });

      return res.status(201).json({
        message: "Successfully enrolled in course",
        course: enrolledCourse,
      });
    } catch (e: any) {
      if (e.statusCode) {
        return res.status(e.statusCode).json({ error: e.message });
      }

      if (String(e.message).toLowerCase().includes("duplicate entry")) {
        return res.status(409).json({
          error: "You have already enrolled in this course",
        });
      }

      console.error(e);
      return res.status(500).json({ error: "Could not enroll in course" });
    }
  },
  ["student"],
);

// ==========================================
// UNENROLL COURSE (STUDENT)
// ==========================================
const unenrollCourse = withAuth(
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

        const result: any = await tx.execute(
          `UPDATE enrolled_courses
           SET status = 'dropped'
           WHERE student_id = ?
             AND course_id = ?
             AND status = 'enrolled'`,
          [user.userId, courseId],
          { fullResult: true },
        );

        if (Number(result.rowsAffected) === 0) {
          throw Object.assign(
            new Error("You are not enrolled in this course"),
            { statusCode: 404 },
          );
        }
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

// ==========================================
// MAIN API HANDLER
// ==========================================
export default async function handler(req: any, res: any) {
  const action = req.query.action;

  switch (action) {
    case "create":
      return createCourse(req, res);

    case "enroll":
      return enrollCourse(req, res);

    case "list":
      return getCourses(req, res);

    case "available":
      return getAvailableCourses(req, res);

    case "unenroll":
      return unenrollCourse(req, res);

    default:
      return res.status(404).json({ error: "Unknown course action" });
  }
}
