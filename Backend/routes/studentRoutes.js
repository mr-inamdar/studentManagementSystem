const express = require("express");

const router = express.Router();

const {
    getAllStudents,
    getStudentById,
    createStudent,
    uploadRecord,
    updateStudent,
    deleteStudent,
    getCourses
} = require("../Controller/studentController");

// Student CRUD routes
router.get("/students", getAllStudents);
router.get("/students/:roll_no", getStudentById);
router.post("/students", createStudent);
router.put("/students/:roll_no", updateStudent);
router.delete("/students/:roll_no", deleteStudent);

// Courses summary route
router.get("/courses", getCourses);

// Legacy / direct upload route
router.post("/upload", uploadRecord);

module.exports = router;
