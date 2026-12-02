const Student = require("../models/Student");

const VALID_STATUSES = ["Active", "Pending", "Inactive"];

function normalizeStudentPayload(body = {}) {
    const rawSemester = body.semester;
    const semester = rawSemester !== undefined && rawSemester !== null && rawSemester !== ""
        ? Number(rawSemester)
        : null;

    return {
        roll_no: (body.roll_no || body.id || "").trim(),
        full_name: (body.full_name || body.name || "").trim(),
        email: (body.email || "").trim(),
        phone: (body.phone || "").trim() || null,
        gender: (body.gender || "").trim() || null,
        dob: (body.dob || "").trim() || null,
        course_id: body.course_id ? Number(body.course_id) : null,
        course: (body.course || body.course_name || "").trim() || null,
        academic_year: (body.academic_year || body.year || "").trim() || "First Year",
        semester: Number.isNaN(semester) ? null : semester,
        admission_date: (body.admission_date || "").trim() || null,
        status: (body.status || "Active").trim()
    };
}

function validateStudentPayload(data, { requireRollNo = true } = {}) {
    if (requireRollNo && !data.roll_no) {
        return "Student roll number is required.";
    }
    if (!data.full_name) {
        return "Student full name is required.";
    }
    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        return "A valid email address is required.";
    }
    if (!VALID_STATUSES.includes(data.status)) {
        return "Status must be Active, Pending, or Inactive.";
    }
    if (data.semester !== null && (!Number.isInteger(data.semester) || data.semester < 1 || data.semester > 8)) {
        return "Semester must be between 1 and 8.";
    }
    return null;
}

// GET /api/students
exports.getAllStudents = async (req, res) => {
    try {
        const { search, course, status } = req.query;
        const students = await Student.getAllRecords({ search, course, status });

        return res.status(200).json({
            success: true,
            count: students.length,
            data: students
        });
    } catch (error) {
        console.error("getAllStudents Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch student records.",
            error: error.message
        });
    }
};

// GET /api/students/:roll_no
exports.getStudentById = async (req, res) => {
    try {
        const rollNo = req.params.roll_no.trim();
        const student = await Student.getRecordByRollNo(rollNo);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student record not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: student
        });
    } catch (error) {
        console.error("getStudentById Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch student details.",
            error: error.message
        });
    }
};

// POST /api/students (and /upload)
exports.createStudent = async (req, res) => {
    try {
        const data = normalizeStudentPayload(req.body);
        const validationError = validateStudentPayload(data, { requireRollNo: true });

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const existingRoll = await Student.getRecordByRollNo(data.roll_no);
        if (existingRoll) {
            return res.status(409).json({
                success: false,
                message: "That student ID is already in use. Please enter a unique ID."
            });
        }

        const existingEmail = await Student.getRecordByEmail(data.email);
        if (existingEmail) {
            return res.status(409).json({
                success: false,
                message: "A student with that email address already exists."
            });
        }

        const created = await Student.createRecord(data);

        return res.status(201).json({
            success: true,
            message: "Student record inserted.",
            data: created
        });
    } catch (error) {
        console.error("createStudent Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to create student record.",
            error: error.message
        });
    }
};

// Preserve original export alias
exports.uploadRecord = exports.createStudent;

// PUT /api/students/:roll_no
exports.updateStudent = async (req, res) => {
    try {
        const rollNo = req.params.roll_no.trim();
        const existing = await Student.getRecordByRollNo(rollNo);

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Student record not found."
            });
        }

        const data = normalizeStudentPayload({ ...req.body, roll_no: rollNo });
        const validationError = validateStudentPayload(data, { requireRollNo: false });

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const existingEmail = await Student.getRecordByEmail(data.email);
        if (existingEmail && existingEmail.roll_no.toLowerCase() !== rollNo.toLowerCase()) {
            return res.status(409).json({
                success: false,
                message: "Another student is already using that email address."
            });
        }

        const updated = await Student.updateRecord(rollNo, data);

        return res.status(200).json({
            success: true,
            message: "Student record updated.",
            data: updated
        });
    } catch (error) {
        console.error("updateStudent Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update student record.",
            error: error.message
        });
    }
};

// DELETE /api/students/:roll_no
exports.deleteStudent = async (req, res) => {
    try {
        const rollNo = req.params.roll_no.trim();
        const deleted = await Student.deleteRecord(rollNo);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Student record not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Student record deleted."
        });
    } catch (error) {
        console.error("deleteStudent Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete student record.",
            error: error.message
        });
    }
};

// GET /api/courses
exports.getCourses = async (req, res) => {
    try {
        const courses = await Student.getAllCourses();

        return res.status(200).json({
            success: true,
            count: courses.length,
            data: courses
        });
    } catch (error) {
        console.error("getCourses Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch courses.",
            error: error.message
        });
    }
};
