import { withAuth } from "../../utils/auth.js";
import { transaction } from "../../utils/db.js";

export default withAuth(async (req, res, user) => {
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
      // 1. Lock the course row to prevent simultaneous enrollments
      // from exceeding the available seat count.
      const courseRows = await tx.execute(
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
      ) as any[];

      const course = courseRows[0];

      // 2. Check whether the course exists.
      if (!course) {
        throw Object.assign(new Error("Course not found"), {
          statusCode: 404,
        });
      }

      // 3. Check whether the student already has an enrollment record.
      const existing = await tx.execute(
        `SELECT id, status
         FROM enrolled_courses
         WHERE student_id = ? AND course_id = ?`,
        [user.userId, courseId],
      ) as any[];

      if (existing.length > 0) {
        throw Object.assign(
          new Error("You have already enrolled in this course"),
          { statusCode: 409 },
        );
      }

      // 4. Count currently enrolled students.
      const countRows = await tx.execute(
        `SELECT COUNT(*) AS numEnrolled
         FROM enrolled_courses
         WHERE course_id = ? AND status = 'enrolled'`,
        [courseId],
      ) as any[];

      const numEnrolled = Number(countRows[0].numEnrolled);
      const numSeats = Number(course.numSeats);

      // 5. Check available seats.
      if (numEnrolled >= numSeats) {
        throw Object.assign(new Error("This course is full"), {
          statusCode: 409,
        });
      }

      // 6. Insert the enrollment.
      await tx.execute(
        `INSERT INTO enrolled_courses (student_id, course_id)
         VALUES (?, ?)`,
        [user.userId, courseId],
      );

      // 7. Prepare the enrolled course response.
      enrolledCourse = {
        id: course.id,
        courseCode: course.courseCode,
        courseName: course.courseName,
        faculty: course.faculty,
        major: course.major,
        numSeats,
        numEnrolled: numEnrolled + 1,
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

    // Handles duplicate enrollment if the unique constraint is violated.
    if (String(e.message).toLowerCase().includes("duplicate entry")) {
      return res.status(409).json({
        error: "You have already enrolled in this course",
      });
    }

    console.error(e);
    return res.status(500).json({ error: "Could not enroll in course" });
  }
}, ["student"]);
