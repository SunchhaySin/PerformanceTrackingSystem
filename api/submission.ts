import { withAuth } from "../utils/auth.js";
import { query } from "../utils/db.js";

const ISO = (col: string) => `DATE_FORMAT(${col}, '%Y-%m-%dT%H:%i:%sZ')`;

// ==========================================
// LIST SUBMISSIONS FOR ONE COURSE (INSTRUCTOR)
// ==========================================
const listSubmissions = withAuth(
  async (req, res, user) => {
    if (req.method !== "GET") {
      return res.status(405).json({ error: "Use GET" });
    }

    const courseCode = String(req.query.courseCode ?? "").trim().toUpperCase();
    const assignmentId = String(req.query.assignmentId ?? "").trim();

    if (!courseCode) {
      return res.status(400).json({ error: "Please provide a course code" });
    }

    try {
      // the course must exist AND belong to this instructor
      const owned = await query(
        `SELECT id FROM courses WHERE course_code = ? AND instructor_id = ?`,
        [courseCode, user.userId],
      );
      if (owned.length === 0) {
        return res.status(404).json({ error: "Course not found" });
      }

      const params: any[] = [owned[0].id];
      let assignmentFilter = "";
      if (assignmentId) {
        assignmentFilter = "AND a.id = ?";
        params.push(assignmentId);
      }

      const rows = await query(
        `SELECT s.id,
                s.assignment_id AS assignmentId,
                a.title AS assignmentTitle,
                a.max_score AS maxScore,
                DATE_FORMAT(a.due_date, '%Y-%m-%dT%H:%i:%sZ') AS dueAt,
                u.id AS studentId,
                u.first_name AS firstName,
                u.last_name AS lastName,
                u.email,
                DATE_FORMAT(s.submitted_at, '%Y-%m-%dT%H:%i:%sZ') AS submittedAt,
                s.student_note AS studentNote,
                s.score,
                s.instructor_note AS instructorNote,
                CASE WHEN s.submitted_at > a.due_date THEN 'late' ELSE 'submitted' END AS status
         FROM submissions s
         JOIN assignments a ON a.id = s.assignment_id
         JOIN users u ON u.id = s.student_id
         WHERE a.course_id = ? ${assignmentFilter}
         ORDER BY a.due_date DESC, u.last_name, u.first_name`,
        params,
      );

      const submissions = rows.map((r: any) => ({
        id: r.id,
        assignment: {
          id: r.assignmentId,
          title: r.assignmentTitle,
          dueAt: r.dueAt,
          maxScore: Number(r.maxScore),
        },
        student: {
          id: r.studentId,
          firstName: r.firstName,
          lastName: r.lastName,
          email: r.email,
        },
        submittedAt: r.submittedAt,
        status: r.status as "submitted" | "late",
        studentNote: r.studentNote,
        score: r.score === null ? null : Number(r.score),
        instructorNote: r.instructorNote,
        graded: r.score !== null,
      }));

      return res.status(200).json({ submissions });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ error: "Could not load submissions" });
    }
  },
  ["instructor"],
);

/* ==========================================
   INSTRUCTOR: grade a submission
   POST ?action=grade   { submissionId, score, instructorNote }
   ========================================== */
const gradeSubmission = withAuth(
  async (req, res, user) => {
    if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

    const submissionId = String(req.body?.submissionId ?? "").trim();
    const score = Number(req.body?.score);
    const note = String(req.body?.instructorNote ?? "").trim();

    if (!submissionId) return res.status(400).json({ error: "Please provide a submission ID" });
    if (note.length > 5000) return res.status(400).json({ error: "Feedback is too long" });
    if (req.body?.score === "" || req.body?.score == null || Number.isNaN(score)) {
      return res.status(400).json({ error: "Please enter a score" });
    }

    try {
      // the submission must belong to a course owned by this instructor
      const rows = await query(
        `SELECT s.id, a.max_score AS maxScore
         FROM submissions s
         JOIN assignments a ON a.id = s.assignment_id
         JOIN courses c ON c.id = a.course_id
         WHERE s.id = ? AND c.instructor_id = ?`,
        [submissionId, user.userId],
      );
      if (rows.length === 0) return res.status(404).json({ error: "Submission not found" });

      const max = Number(rows[0].maxScore);
      if (score < 0 || score > max) {
        return res.status(400).json({ error: `Score must be between 0 and ${max}` });
      }

      const rounded = Math.round(score * 100) / 100;
      await query(
        `UPDATE submissions SET score = ?, instructor_note = ? WHERE id = ?`,
        [rounded, note || null, submissionId],
      );

      return res.status(200).json({
        submission: { id: submissionId, score: rounded, instructorNote: note || null, graded: true },
      });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ error: "Could not save the grade" });
    }
  },
  ["instructor"],
);

/* ==========================================
   STUDENT: my assignments in a course, with my submission
   GET ?action=mine&courseCode=CS101
   ========================================== */
const mySubmissions = withAuth(
  async (req, res, user) => {
    if (req.method !== "GET") return res.status(405).json({ error: "Use GET" });

    const courseCode = String(req.query.courseCode ?? "").trim().toUpperCase();
    if (!courseCode) return res.status(400).json({ error: "Please provide a course code" });

    try {
      // any enrollment row counts, so a student who dropped can still see their history
      const course = await query(
        `SELECT c.id, e.status
         FROM courses c
         JOIN enrolled_courses e ON e.course_id = c.id AND e.student_id = ?
         WHERE c.course_code = ?`,
        [user.userId, courseCode],
      );
      if (course.length === 0) return res.status(404).json({ error: "Course not found" });

      const rows = await query(
        `SELECT a.id, a.title, a.max_score AS maxScore, ${ISO("a.due_date")} AS dueAt,
                s.id AS submissionId,
                ${ISO("s.submitted_at")} AS submittedAt,
                s.student_note AS studentNote, s.score, s.instructor_note AS instructorNote,
                CASE WHEN s.id IS NULL THEN 'not_submitted'
                     WHEN s.submitted_at > a.due_date THEN 'late'
                     ELSE 'submitted' END AS status
         FROM assignments a
         LEFT JOIN submissions s ON s.assignment_id = a.id AND s.student_id = ?
         WHERE a.course_id = ?
         ORDER BY a.due_date`,
        [user.userId, course[0].id],
      );

      return res.status(200).json({
        canSubmit: course[0].status === "enrolled",
        assignments: rows.map((r: any) => ({
          id: r.id,
          title: r.title,
          dueAt: r.dueAt,
          maxScore: Number(r.maxScore),
          status: r.status,
          submittedAt: r.submittedAt,
          studentNote: r.studentNote,
          score: r.score === null ? null : Number(r.score),
          instructorNote: r.instructorNote,
          graded: r.score !== null,
        })),
      });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ error: "Could not load assignments" });
    }
  },
  ["student"],
);

/* ==========================================
   STUDENT: submit or resubmit
   POST ?action=submit   { assignmentId, note }
   ========================================== */
const submitWork = withAuth(
  async (req, res, user) => {
    if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

    const assignmentId = String(req.body?.assignmentId ?? "").trim();
    const note = String(req.body?.note ?? "").trim();

    if (!assignmentId) return res.status(400).json({ error: "Please provide an assignment ID" });
    if (!note) return res.status(400).json({ error: "Please write your submission" });
    if (note.length > 5000) return res.status(400).json({ error: "Submission is too long (5000 characters max)" });

    try {
      // the assignment must be in a course this student is actively enrolled in
      const allowed = await query(
        `SELECT a.id
         FROM assignments a
         JOIN enrolled_courses e
           ON e.course_id = a.course_id AND e.student_id = ? AND e.status = 'enrolled'
         WHERE a.id = ?`,
        [user.userId, assignmentId],
      );
      if (allowed.length === 0) return res.status(404).json({ error: "Assignment not found" });

      const existing = await query(
        `SELECT id, score FROM submissions WHERE assignment_id = ? AND student_id = ?`,
        [assignmentId, user.userId],
      );

      if (existing.length > 0) {
        if (existing[0].score !== null) {
          return res.status(409).json({ error: "This submission has already been graded" });
        }
        await query(
          `UPDATE submissions
           SET student_note = ?, submitted_at = CURRENT_TIMESTAMP
           WHERE id = ? AND score IS NULL`,
          [note, existing[0].id],
        );
      } else {
        await query(
          `INSERT INTO submissions (assignment_id, student_id, student_note) VALUES (?, ?, ?)`,
          [assignmentId, user.userId, note],
        );
      }

      const rows = await query(
        `SELECT s.id, ${ISO("s.submitted_at")} AS submittedAt, s.student_note AS studentNote,
                CASE WHEN s.submitted_at > a.due_date THEN 'late' ELSE 'submitted' END AS status
         FROM submissions s JOIN assignments a ON a.id = s.assignment_id
         WHERE s.assignment_id = ? AND s.student_id = ?`,
        [assignmentId, user.userId],
      );

      return res.status(201).json({ submission: rows[0] });
    } catch (e: any) {
      if (String(e.message).toLowerCase().includes("duplicate entry")) {
        return res.status(409).json({ error: "You have already submitted this assignment" });
      }
      console.error(e);
      return res.status(500).json({ error: "Could not submit your work" });
    }
  },
  ["student"],
);

export default async function handler(req: any, res: any) {
  switch (req.query.action) {
    case "list":   return listSubmissions(req, res);
    case "grade":  return gradeSubmission(req, res);
    case "mine":   return mySubmissions(req, res);
    case "submit": return submitWork(req, res);
    default:       return res.status(404).json({ error: "Unknown submission action" });
  }
}