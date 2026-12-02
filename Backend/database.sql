CREATE DATABASE IF NOT EXISTS student_management;

USE student_management;

CREATE TABLE IF NOT EXISTS departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    department_name VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_name VARCHAR(100) UNIQUE NOT NULL,
    department_id INT,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS students (
    roll_no VARCHAR(20) PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    gender VARCHAR(15),
    dob DATE,
    course_id INT,
    academic_year VARCHAR(30) DEFAULT 'First Year',
    semester INT CHECK (semester IS NULL OR semester BETWEEN 1 AND 8),
    admission_date DATE DEFAULT (CURRENT_DATE),
    status VARCHAR(20) DEFAULT 'Active'
        CHECK (status IN ('Active', 'Pending', 'Inactive')),
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL
);

INSERT IGNORE INTO departments (id, department_name) VALUES
    (1, 'Computer Applications'),
    (2, 'Management'),
    (3, 'Computer Science'),
    (4, 'Commerce');

INSERT IGNORE INTO courses (id, course_name, department_id) VALUES
    (1, 'BCA', 1),
    (2, 'BBA', 2),
    (3, 'B.Sc. Computer Science', 3),
    (4, 'B.Com', 4);

INSERT IGNORE INTO students
    (roll_no, full_name, email, phone, gender, dob, course_id, academic_year, semester, admission_date, status)
VALUES
    ('STU26001', 'Aarav Shah', 'aarav.shah@example.com', '+91 98765 10001', 'Male', '2005-03-14', 1, 'Third Year', 5, '2024-07-10', 'Active'),
    ('STU26002', 'Ananya Mehta', 'ananya.mehta@example.com', '+91 98765 10002', 'Female', '2006-06-22', 2, 'Second Year', 3, '2025-07-12', 'Active'),
    ('STU26003', 'Rehan Khan', 'rehan.khan@example.com', '+91 98765 10003', 'Male', '2005-01-09', 3, 'Third Year', 5, '2024-07-11', 'Active'),
    ('STU26004', 'Diya Patel', 'diya.patel@example.com', '+91 98765 10004', 'Female', '2007-08-30', 4, 'First Year', 1, '2026-07-15', 'Pending'),
    ('STU26005', 'Kabir Joshi', 'kabir.joshi@example.com', '+91 98765 10005', 'Male', '2006-11-05', 1, 'Second Year', 3, '2025-07-14', 'Active'),
    ('STU26006', 'Sara Fernandes', 'sara.fernandes@example.com', '+91 98765 10006', 'Female', '2005-05-19', 2, 'Third Year', 6, '2024-07-09', 'Inactive'),
    ('STU26007', 'Vivaan Desai', 'vivaan.desai@example.com', '+91 98765 10007', 'Male', '2007-02-18', 3, 'First Year', 1, '2026-07-18', 'Active'),
    ('STU26008', 'Mira Iyer', 'mira.iyer@example.com', '+91 98765 10008', 'Female', '2006-09-27', 4, 'Second Year', 4, '2025-07-16', 'Active');
