const STORAGE_KEY = "campus-students-v1";
const API_BASE =
    window.location.protocol === "file:" || !window.location.port || window.location.port !== "5000"
        ? "http://localhost:5000/api"
        : "/api";

const PAGE_SIZE = 8;

const seedStudents = [
    {
        roll_no: "STU26001",
        full_name: "Aarav Shah",
        email: "aarav.shah@example.com",
        course: "BCA",
        department: "Computer Applications",
        academic_year: "Third Year",
        semester: 5,
        gender: "Male",
        dob: "2005-03-14",
        admission_date: "2024-07-10",
        phone: "+91 98765 10001",
        status: "Active"
    },
    {
        roll_no: "STU26002",
        full_name: "Ananya Mehta",
        email: "ananya.mehta@example.com",
        course: "BBA",
        department: "Management",
        academic_year: "Second Year",
        semester: 3,
        gender: "Female",
        dob: "2006-06-22",
        admission_date: "2025-07-12",
        phone: "+91 98765 10002",
        status: "Active"
    },
    {
        roll_no: "STU26003",
        full_name: "Rehan Khan",
        email: "rehan.khan@example.com",
        course: "B.Sc. Computer Science",
        department: "Computer Science",
        academic_year: "Third Year",
        semester: 5,
        gender: "Male",
        dob: "2005-01-09",
        admission_date: "2024-07-11",
        phone: "+91 98765 10003",
        status: "Active"
    },
    {
        roll_no: "STU26004",
        full_name: "Diya Patel",
        email: "diya.patel@example.com",
        course: "B.Com",
        department: "Commerce",
        academic_year: "First Year",
        semester: 1,
        gender: "Female",
        dob: "2007-08-30",
        admission_date: "2026-07-15",
        phone: "+91 98765 10004",
        status: "Pending"
    },
    {
        roll_no: "STU26005",
        full_name: "Kabir Joshi",
        email: "kabir.joshi@example.com",
        course: "BCA",
        department: "Computer Applications",
        academic_year: "Second Year",
        semester: 3,
        gender: "Male",
        dob: "2006-11-05",
        admission_date: "2025-07-14",
        phone: "+91 98765 10005",
        status: "Active"
    },
    {
        roll_no: "STU26006",
        full_name: "Sara Fernandes",
        email: "sara.fernandes@example.com",
        course: "BBA",
        department: "Management",
        academic_year: "Third Year",
        semester: 6,
        gender: "Female",
        dob: "2005-05-19",
        admission_date: "2024-07-09",
        phone: "+91 98765 10006",
        status: "Inactive"
    },
    {
        roll_no: "STU26007",
        full_name: "Vivaan Desai",
        email: "vivaan.desai@example.com",
        course: "B.Sc. Computer Science",
        department: "Computer Science",
        academic_year: "First Year",
        semester: 1,
        gender: "Male",
        dob: "2007-02-18",
        admission_date: "2026-07-18",
        phone: "+91 98765 10007",
        status: "Active"
    },
    {
        roll_no: "STU26008",
        full_name: "Mira Iyer",
        email: "mira.iyer@example.com",
        course: "B.Com",
        department: "Commerce",
        academic_year: "Second Year",
        semester: 4,
        gender: "Female",
        dob: "2006-09-27",
        admission_date: "2025-07-16",
        phone: "+91 98765 10008",
        status: "Active"
    }
];

let students = loadLocalStudents();
let statusMode = "all";
let currentView = "dashboard";
let currentPage = 1;
let isApiConnected = false;
let activeViewRollNo = null;

function normalizeStudent(record) {
    return {
        roll_no: record.roll_no || record.id || "",
        full_name: record.full_name || record.name || "",
        email: record.email || "",
        phone: record.phone || "",
        gender: record.gender || "",
        dob: record.dob || "",
        course: record.course || record.course_name || "",
        department: record.department || record.department_name || "",
        academic_year: record.academic_year || record.year || "First Year",
        semester: record.semester ? Number(record.semester) : "",
        admission_date: record.admission_date || "",
        status: record.status || "Active"
    };
}

function loadLocalStudents() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const list = saved ? JSON.parse(saved) : seedStudents;
        return list.map(normalizeStudent);
    } catch {
        return seedStudents.map(normalizeStudent);
    }
}

function persistLocal() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function setConnectionBadge(connected) {
    isApiConnected = connected;
    const badge = document.getElementById("connectionStatus");
    if (!badge) {
        return;
    }
    badge.innerHTML = connected
        ? '<span></span> MySQL connected'
        : '<span style="background:#c48a35"></span> Local data';
}

function initials(name) {
    return String(name || "ST")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0] || "")
        .join("")
        .toUpperCase();
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}

function showToast(message) {
    const toast = document.getElementById("toast");
    document.getElementById("toastMessage").textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function logActivity(title, detail, tone = "green") {
    const list = document.getElementById("activityList");
    if (!list) {
        return;
    }
    const item = document.createElement("div");
    item.className = "activity-item";
    item.innerHTML = `
        <span class="activity-dot ${tone}"></span>
        <div>
            <strong>${escapeHTML(title)}</strong>
            <p>${escapeHTML(detail)}</p>
            <small>Just now</small>
        </div>
    `;
    list.prepend(item);
    while (list.children.length > 5) {
        list.removeChild(list.lastElementChild);
    }
}

async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_BASE}${path}`, {
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        },
        ...options
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.success === false) {
        throw new Error(payload.message || `Request failed (${response.status})`);
    }
    return payload;
}

async function loadStudentsFromApi() {
    try {
        const result = await apiRequest("/students");
        students = (result.data || []).map(normalizeStudent);
        persistLocal();
        setConnectionBadge(true);
    } catch {
        students = loadLocalStudents();
        setConnectionBadge(false);
    }
    renderAll();
}

function renderStats() {
    document.getElementById("totalStudents").textContent = students.length;
    document.getElementById("activeStudents").textContent = students.filter(
        (s) => s.status === "Active"
    ).length;
    document.getElementById("totalCourses").textContent = new Set(
        students.map((s) => s.course).filter(Boolean)
    ).size;
    document.getElementById("newStudents").textContent = Math.min(students.length, 2);
    document.getElementById("sidebarStudentCount").textContent = students.length;
}

function renderCourseFilter() {
    const select = document.getElementById("courseFilter");
    const current = select.value;
    const courses = [...new Set(students.map((s) => s.course).filter(Boolean))].sort();
    select.innerHTML =
        '<option value="all">All courses</option>' +
        courses
            .map((course) => `<option value="${escapeHTML(course)}">${escapeHTML(course)}</option>`)
            .join("");
    if (courses.includes(current)) {
        select.value = current;
    }
}

function renderCourses() {
    const defaultCourses = ["BCA", "BBA", "B.Sc. Computer Science", "B.Com"];
    const dynamicCourses = [...new Set(students.map((s) => s.course).filter(Boolean))];
    const courses = [...new Set([...defaultCourses, ...dynamicCourses])];
    const colors = ["#7c9e35", "#a58bc5", "#d39b5e", "#72a9bd"];

    document.getElementById("courseDistribution").innerHTML = courses
        .map((course, index) => {
            const count = students.filter((s) => s.course === course).length;
            const percent = students.length ? Math.round((count / students.length) * 100) : 0;
            return `
                <div class="course-row">
                    <div class="course-row-top">
                        <span>${escapeHTML(course)}</span>
                        <span>${count} <small style="color:var(--muted);font-weight:500">(${percent}%)</small></span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" style="width:${percent}%;background:${colors[index % colors.length]}"></div>
                    </div>
                </div>
            `;
        })
        .join("");
}

function visibleStudents() {
    const query = document.getElementById("studentSearch").value.trim().toLowerCase();
    const course = document.getElementById("courseFilter").value;

    return students.filter((s) => {
        const matchesQuery = [s.full_name, s.roll_no, s.email, s.course].some((value) =>
            String(value).toLowerCase().includes(query)
        );
        const matchesCourse = course === "all" || s.course === course;
        const matchesStatus = statusMode === "all" || s.status === statusMode;
        return matchesQuery && matchesCourse && matchesStatus;
    });
}

function renderPagination(totalRows) {
    const pagination = document.querySelector(".pagination");
    if (!pagination) {
        return;
    }

    const totalPages = Math.max(1, Math.ceil(totalRows / PAGE_SIZE));
    if (currentPage > totalPages) {
        currentPage = totalPages;
    }

    let buttons = `<button type="button" data-page="prev" ${currentPage === 1 ? "disabled" : ""} aria-label="Previous page"><i class="bi bi-chevron-left"></i></button>`;
    for (let page = 1; page <= totalPages; page += 1) {
        buttons += `<button type="button" data-page="${page}" class="${page === currentPage ? "page-current" : ""}">${page}</button>`;
    }
    buttons += `<button type="button" data-page="next" ${currentPage === totalPages ? "disabled" : ""} aria-label="Next page"><i class="bi bi-chevron-right"></i></button>`;

    pagination.innerHTML = buttons;
}

function renderTable() {
    const rows = visibleStudents();
    const body = document.getElementById("studentTableBody");
    const palette = ["", "purple", "orange", "blue"];

    const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    if (currentPage > totalPages) {
        currentPage = totalPages;
    }
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const pagedRows = rows.slice(startIndex, startIndex + PAGE_SIZE);

    body.innerHTML = pagedRows
        .map((s, index) => `
            <tr>
                <td>
                    <div class="student-cell">
                        <span class="student-avatar ${palette[(startIndex + index) % 4]}">${escapeHTML(initials(s.full_name))}</span>
                        <span>
                            <button type="button" class="student-name-link" data-action="view" data-id="${escapeHTML(s.roll_no)}">${escapeHTML(s.full_name)}</button>
                            <small>${escapeHTML(s.email)}</small>
                        </span>
                    </div>
                </td>
                <td>${escapeHTML(s.roll_no)}</td>
                <td>${escapeHTML(s.course || "—")}</td>
                <td>${escapeHTML(s.academic_year || "—")}</td>
                <td><span class="status-pill status-${s.status.toLowerCase()}">${escapeHTML(s.status)}</span></td>
                <td>
                    <div class="row-actions">
                        <button type="button" class="row-action view" data-action="view" data-id="${escapeHTML(s.roll_no)}" title="View ${escapeHTML(s.full_name)}" aria-label="View ${escapeHTML(s.full_name)}">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button type="button" class="row-action" data-action="edit" data-id="${escapeHTML(s.roll_no)}" title="Edit ${escapeHTML(s.full_name)}" aria-label="Edit ${escapeHTML(s.full_name)}">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button type="button" class="row-action delete" data-action="delete" data-id="${escapeHTML(s.roll_no)}" title="Delete ${escapeHTML(s.full_name)}" aria-label="Delete ${escapeHTML(s.full_name)}">
                            <i class="bi bi-trash3"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `)
        .join("");

    document.getElementById("emptyState").hidden = rows.length !== 0;
    document.getElementById("tableSummary").textContent =
        rows.length === 0
            ? "Showing 0 students"
            : `Showing ${startIndex + 1}–${startIndex + pagedRows.length} of ${rows.length} students`;

    renderPagination(rows.length);
    renderStats();
    renderCourses();
}

function renderAll() {
    renderCourseFilter();
    renderTable();
}

function openModal(student = null) {
    const modal = document.getElementById("studentModal");
    const form = document.getElementById("studentForm");
    form.reset();
    document.getElementById("formError").textContent = "";
    document.getElementById("editStudentId").value = student ? student.roll_no : "";
    document.getElementById("modalTitle").textContent = student ? "Update student" : "Add new student";
    document.getElementById("saveButtonText").textContent = student ? "Update student" : "Save student";

    if (student) {
        document.getElementById("studentName").value = student.full_name;
        document.getElementById("studentId").value = student.roll_no;
        document.getElementById("studentEmail").value = student.email;
        document.getElementById("studentCourse").value = student.course;
        document.getElementById("studentYear").value = student.academic_year;
        document.getElementById("studentSemester").value = student.semester ? String(student.semester) : "";
        document.getElementById("studentGender").value = student.gender || "";
        document.getElementById("studentDob").value = student.dob || "";
        document.getElementById("studentPhone").value = student.phone || "";
        document.getElementById("studentStatus").value = student.status;
        document.getElementById("studentId").readOnly = true;
    } else {
        document.getElementById("studentId").readOnly = false;
    }

    modal.hidden = false;
    document.getElementById("studentName").focus();
}

function closeModal() {
    document.getElementById("studentModal").hidden = true;
}

async function openViewModal(rollNo) {
    let student = students.find((s) => s.roll_no === rollNo);
    if (!student) {
        return;
    }

    if (isApiConnected) {
        try {
            const result = await apiRequest(`/students/${encodeURIComponent(rollNo)}`);
            if (result.data) {
                student = normalizeStudent(result.data);
            }
        } catch {
            // Fall back to already loaded record
        }
    }

    activeViewRollNo = student.roll_no;
    document.getElementById("viewAvatar").textContent = initials(student.full_name);
    document.getElementById("viewName").textContent = student.full_name;
    document.getElementById("viewRollNo").textContent = student.roll_no;

    const statusPill = document.getElementById("viewStatusPill");
    statusPill.textContent = student.status;
    statusPill.className = `status-pill status-${student.status.toLowerCase()}`;

    const detailItems = [
        ["Email", student.email || "—"],
        ["Phone", student.phone || "—"],
        ["Course", student.course || "—"],
        ["Department", student.department || "—"],
        ["Academic year", student.academic_year || "—"],
        ["Semester", student.semester ? `Semester ${student.semester}` : "—"],
        ["Gender", student.gender || "—"],
        ["Date of birth", student.dob || "—"],
        ["Admission date", student.admission_date || "—"],
        ["Record source", isApiConnected ? "MySQL Database" : "Local Storage"]
    ];

    document.getElementById("viewDetailsGrid").innerHTML = detailItems
        .map(
            ([label, value]) => `
                <div class="details-item">
                    <dt>${escapeHTML(label)}</dt>
                    <dd>${escapeHTML(value)}</dd>
                </div>
            `
        )
        .join("");

    document.getElementById("viewStudentModal").hidden = false;
    document.getElementById("closeViewModal").focus();
}

function closeViewModal() {
    document.getElementById("viewStudentModal").hidden = true;
    activeViewRollNo = null;
}

function setView(view) {
    currentView = view;
    document.querySelectorAll(".nav-button[data-view]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.view === view);
    });

    const titles = {
        dashboard: ["OVERVIEW", "Dashboard", "Welcome back! Here's what's happening at your campus."],
        students: ["DIRECTORY", "All Students", "Browse, search and manage your student records."],
        courses: ["ACADEMICS", "Courses / Departments", "A quick look at the courses in your campus."],
        settings: ["PREFERENCES", "Settings", "Manage your student portal preferences."]
    };

    const info = titles[view] || titles.dashboard;
    document.getElementById("pageEyebrow").textContent = info[0];
    document.getElementById("pageTitle").textContent = info[1];
    document.getElementById("pageSubtitle").textContent = info[2];
    document.getElementById("directoryTitle").textContent =
        view === "students" ? "All student records" : "Recently added students";

    if (view === "students") {
        document.getElementById("studentSearch").focus();
    }
    document.getElementById("studentsPanel").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

document.getElementById("studentSearch").addEventListener("input", () => {
    currentPage = 1;
    renderTable();
});

document.getElementById("courseFilter").addEventListener("change", () => {
    currentPage = 1;
    renderTable();
});

document.getElementById("filterStatus").addEventListener("click", () => {
    const modes = ["all", "Active", "Pending", "Inactive"];
    statusMode = modes[(modes.indexOf(statusMode) + 1) % modes.length];
    document.querySelector("#filterStatus span").textContent =
        statusMode === "all" ? "All status" : statusMode;
    currentPage = 1;
    renderTable();
});

document.querySelector(".pagination").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-page]");
    if (!button || button.disabled) {
        return;
    }

    const totalPages = Math.max(1, Math.ceil(visibleStudents().length / PAGE_SIZE));
    const target = button.dataset.page;

    if (target === "prev" && currentPage > 1) {
        currentPage -= 1;
    } else if (target === "next" && currentPage < totalPages) {
        currentPage += 1;
    } else {
        const numericPage = Number(target);
        if (!Number.isNaN(numericPage)) {
            currentPage = numericPage;
        }
    }
    renderTable();
});

document.getElementById("studentTableBody").addEventListener("click", async (event) => {
    const trigger = event.target.closest("[data-action]");
    if (!trigger) {
        return;
    }

    const rollNo = trigger.dataset.id;
    const student = students.find((s) => s.roll_no === rollNo);
    if (!student) {
        return;
    }

    if (trigger.dataset.action === "view") {
        openViewModal(rollNo);
        return;
    }

    if (trigger.dataset.action === "edit") {
        openModal(student);
        return;
    }

    if (
        trigger.dataset.action === "delete" &&
        confirm(`Delete the record for ${student.full_name}? This cannot be undone.`)
    ) {
        if (isApiConnected) {
            try {
                await apiRequest(`/students/${encodeURIComponent(rollNo)}`, {
                    method: "DELETE"
                });
                await loadStudentsFromApi();
                logActivity("Student deleted", `${student.full_name} (${rollNo}) removed.`, "purple");
                showToast("Student record deleted");
            } catch (error) {
                showToast(error.message || "Failed to delete student");
            }
        } else {
            students = students.filter((s) => s.roll_no !== rollNo);
            persistLocal();
            renderAll();
            logActivity("Student deleted", `${student.full_name} (${rollNo}) removed.`, "purple");
            showToast("Student record deleted");
        }
    }
});

document.getElementById("studentForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const editingId = document.getElementById("editStudentId").value;
    const errorBox = document.getElementById("formError");
    errorBox.textContent = "";

    const record = normalizeStudent({
        roll_no: document.getElementById("studentId").value.trim(),
        full_name: document.getElementById("studentName").value.trim(),
        email: document.getElementById("studentEmail").value.trim(),
        course: document.getElementById("studentCourse").value,
        academic_year: document.getElementById("studentYear").value,
        semester: document.getElementById("studentSemester").value,
        gender: document.getElementById("studentGender").value,
        dob: document.getElementById("studentDob").value,
        phone: document.getElementById("studentPhone").value.trim(),
        status: document.getElementById("studentStatus").value
    });

    const duplicate = students.some(
        (s) => s.roll_no.toLowerCase() === record.roll_no.toLowerCase() && s.roll_no !== editingId
    );
    if (duplicate) {
        errorBox.textContent = "That student ID is already in use. Please enter a unique ID.";
        return;
    }

    if (isApiConnected) {
        try {
            if (editingId) {
                await apiRequest(`/students/${encodeURIComponent(editingId)}`, {
                    method: "PUT",
                    body: JSON.stringify(record)
                });
                logActivity("Record updated", `${record.full_name} (${record.roll_no}) updated.`, "purple");
                showToast("Student details updated");
            } else {
                await apiRequest("/students", {
                    method: "POST",
                    body: JSON.stringify(record)
                });
                logActivity("New student added", `${record.full_name} enrolled in ${record.course}.`, "green");
                showToast("Student added successfully");
            }
            await loadStudentsFromApi();
            closeModal();
        } catch (error) {
            errorBox.textContent = error.message || "Unable to save student record.";
        }
        return;
    }

    if (editingId) {
        students = students.map((s) => (s.roll_no === editingId ? { ...s, ...record } : s));
        logActivity("Record updated", `${record.full_name} (${record.roll_no}) updated.`, "purple");
        showToast("Student details updated");
    } else {
        record.admission_date = new Date().toISOString().slice(0, 10);
        students.unshift(record);
        logActivity("New student added", `${record.full_name} enrolled in ${record.course}.`, "green");
        showToast("Student added successfully");
    }

    persistLocal();
    renderAll();
    closeModal();
});

document.getElementById("openAddStudent").addEventListener("click", () => openModal());
document.getElementById("addStudentButton").addEventListener("click", () => openModal());
document.getElementById("viewAllStudents").addEventListener("click", () => setView("students"));
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelModal").addEventListener("click", closeModal);
document.getElementById("studentModal").addEventListener("click", (event) => {
    if (event.target.id === "studentModal") {
        closeModal();
    }
});

document.getElementById("closeViewModal").addEventListener("click", closeViewModal);
document.getElementById("closeViewModalBtn").addEventListener("click", closeViewModal);
document.getElementById("viewStudentModal").addEventListener("click", (event) => {
    if (event.target.id === "viewStudentModal") {
        closeViewModal();
    }
});
document.getElementById("editFromViewBtn").addEventListener("click", () => {
    const rollNo = activeViewRollNo;
    closeViewModal();
    const student = students.find((s) => s.roll_no === rollNo);
    if (student) {
        openModal(student);
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeModal();
        closeViewModal();
    }
});

document.querySelectorAll(".nav-button[data-view], .panel-link").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
});

const THEME_STORAGE_KEY = "color-scheme";
const systemColorScheme = window.matchMedia("(prefers-color-scheme: dark)");
let memoryColorScheme = null;

function getStoredColorScheme() {
    try {
        const value = localStorage.getItem(THEME_STORAGE_KEY);
        return value === "light" || value === "dark" ? value : null;
    } catch {
        return memoryColorScheme;
    }
}

function getEffectiveTheme() {
    const stored = getStoredColorScheme();
    if (stored) {
        return stored;
    }
    return systemColorScheme.matches ? "dark" : "light";
}

function syncThemeUI() {
    const stored = getStoredColorScheme();
    const effective = getEffectiveTheme();
    const isDark = effective === "dark";

    const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (colorSchemeMeta) {
        colorSchemeMeta.content = stored || "light dark";
    }

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
        themeColorMeta.content = isDark ? "#141b0c" : "#d6ef8a";
    }

    document.documentElement.dataset.theme = effective;

    const sidebarToggle = document.getElementById("themeToggle");
    if (sidebarToggle) {
        sidebarToggle.setAttribute("aria-pressed", String(isDark));
        const label = sidebarToggle.querySelector("span:first-child");
        if (label) {
            label.innerHTML = isDark
                ? '<i class="bi bi-sun"></i> Light mode'
                : '<i class="bi bi-moon-stars"></i> Dark mode';
        }
    }

    const mobileToggle = document.getElementById("mobileThemeToggle");
    if (mobileToggle) {
        mobileToggle.setAttribute("aria-pressed", String(isDark));
        mobileToggle.innerHTML = isDark
            ? '<i class="bi bi-sun"></i>'
            : '<i class="bi bi-moon-stars"></i>';
    }
}

function toggleColorScheme() {
    const currentEffective = getEffectiveTheme();
    const target = currentEffective === "dark" ? "light" : "dark";
    const systemTheme = systemColorScheme.matches ? "dark" : "light";
    memoryColorScheme = target === systemTheme ? null : target;

    try {
        if (memoryColorScheme === null) {
            localStorage.removeItem(THEME_STORAGE_KEY);
        } else {
            localStorage.setItem(THEME_STORAGE_KEY, memoryColorScheme);
        }
    } catch {
        // memoryColorScheme fallback already holds the override
    }

    syncThemeUI();
}

document.getElementById("themeToggle").addEventListener("click", toggleColorScheme);
const mobileThemeButton = document.getElementById("mobileThemeToggle");
if (mobileThemeButton) {
    mobileThemeButton.addEventListener("click", toggleColorScheme);
}

systemColorScheme.addEventListener("change", () => {
    if (!getStoredColorScheme()) {
        syncThemeUI();
    }
});

window.addEventListener("storage", (event) => {
    if (event.key === THEME_STORAGE_KEY) {
        syncThemeUI();
    }
});

syncThemeUI();

document.getElementById("academicYear").addEventListener("change", (event) => {
    showToast(`Academic year set to ${event.target.value}`);
});

loadStudentsFromApi();
