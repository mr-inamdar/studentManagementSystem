const { pool } = require("../db");

const BASE_SELECT = `
    SELECT
        s.roll_no,
        s.full_name,
        s.email,
        s.phone,
        s.gender,
        s.dob,
        s.course_id,
        c.course_name AS course,
        d.department_name AS department,
        s.academic_year,
        s.semester,
        s.admission_date,
        s.status
    FROM students s
    LEFT JOIN courses c ON s.course_id = c.id
    LEFT JOIN departments d ON c.department_id = d.id
`;

async function findOrCreateCourseId(courseName) {
    if (!courseName) {
        return null;
    }

    const trimmed = String(courseName).trim();
    if (!trimmed) {
        return null;
    }

    const [rows] = await pool.query(
        "SELECT id FROM courses WHERE course_name = ? LIMIT 1",
        [trimmed]
    );

    if (rows.length > 0) {
        return rows[0].id;
    }

    const [result] = await pool.query(
        "INSERT INTO courses (course_name) VALUES (?)",
        [trimmed]
    );

    return result.insertId;
}

async function getAllRecords({ search, course, status } = {}) {
    const conditions = [];
    const params = [];

    if (search && String(search).trim()) {
        const pattern = `%${String(search).trim()}%`;
        conditions.push(
            "(s.roll_no LIKE ? OR s.full_name LIKE ? OR s.email LIKE ? OR c.course_name LIKE ?)"
        );
        params.push(pattern, pattern, pattern, pattern);
    }

    if (course && course !== "all") {
        conditions.push("c.course_name = ?");
        params.push(course);
    }

    if (status && status !== "all") {
        conditions.push("s.status = ?");
        params.push(status);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const sql = `${BASE_SELECT} ${whereClause} ORDER BY s.admission_date DESC, s.roll_no ASC`;

    const [rows] = await pool.query(sql, params);
    return rows;
}

async function getRecordByRollNo(rollNo) {
    const sql = `${BASE_SELECT} WHERE s.roll_no = ? LIMIT 1`;
    const [rows] = await pool.query(sql, [rollNo]);
    return rows[0] || null;
}

async function getRecordByEmail(email) {
    const [rows] = await pool.query(
        "SELECT roll_no, email FROM students WHERE email = ? LIMIT 1",
        [email]
    );
    return rows[0] || null;
}

async function createRecord(data) {
    const resolvedCourseId = data.course_id || (await findOrCreateCourseId(data.course));

    const sql = `
        INSERT INTO students
            (roll_no, full_name, email, phone, gender, dob, course_id, academic_year, semester, admission_date, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, CURRENT_DATE), ?)
    `;

    await pool.query(sql, [
        data.roll_no,
        data.full_name,
        data.email,
        data.phone || null,
        data.gender || null,
        data.dob || null,
        resolvedCourseId,
        data.academic_year || "First Year",
        data.semester ?? null,
        data.admission_date || null,
        data.status || "Active"
    ]);

    return getRecordByRollNo(data.roll_no);
}

async function updateRecord(rollNo, data) {
    const resolvedCourseId = data.course_id || (await findOrCreateCourseId(data.course));

    const sql = `
        UPDATE students
        SET
            full_name = ?,
            email = ?,
            phone = ?,
            gender = ?,
            dob = ?,
            course_id = ?,
            academic_year = ?,
            semester = ?,
            admission_date = COALESCE(?, admission_date),
            status = ?
        WHERE roll_no = ?
    `;

    const [result] = await pool.query(sql, [
        data.full_name,
        data.email,
        data.phone || null,
        data.gender || null,
        data.dob || null,
        resolvedCourseId,
        data.academic_year || "First Year",
        data.semester ?? null,
        data.admission_date || null,
        data.status || "Active",
        rollNo
    ]);

    if (result.affectedRows === 0) {
        return null;
    }

    return getRecordByRollNo(rollNo);
}

async function deleteRecord(rollNo) {
    const [result] = await pool.query(
        "DELETE FROM students WHERE roll_no = ?",
        [rollNo]
    );
    return result.affectedRows > 0;
}

async function getAllCourses() {
    const sql = `
        SELECT
            c.id,
            c.course_name,
            d.department_name,
            COUNT(s.roll_no) AS student_count
        FROM courses c
        LEFT JOIN departments d ON c.department_id = d.id
        LEFT JOIN students s ON s.course_id = c.id
        GROUP BY c.id, c.course_name, d.department_name
        ORDER BY c.id ASC
    `;
    const [rows] = await pool.query(sql);
    return rows;
}

module.exports = {
    getAllRecords,
    getRecordByRollNo,
    getRecordByEmail,
    createRecord,
    updateRecord,
    deleteRecord,
    getAllCourses
};
