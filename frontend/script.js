
const API = "http://localhost:5000/students";

const form = document.getElementById("studentForm");
const list = document.getElementById("studentList");
const searchInput = document.getElementById("searchInput");

let editId = null;
let allStudents = [];

// Load all students from MongoDB
async function loadStudents() {
    try {
        const response = await fetch(API);

        if (!response.ok) {
            throw new Error("Failed to load students");
        }

        allStudents = await response.json();

        updateDashboard();
        displayStudents();

    } catch (error) {
        console.log("Error:", error);
        list.innerHTML =
            '<tr><td colspan="5">Unable to load student details</td></tr>';
    }
}

// Update dashboard numbers
function updateDashboard() {
    document.getElementById("totalStudents").textContent =
        allStudents.length;

    document.getElementById("totalRecords").textContent =
        allStudents.length;

    const courses = new Set(
        allStudents.map(student =>
            student.course.trim().toLowerCase()
        )
    );

    document.getElementById("totalCourses").textContent =
        courses.size;
}

// Display student details
function displayStudents() {
    const search = searchInput.value.toLowerCase();

    const filteredStudents = allStudents.filter(student =>
        student.name.toLowerCase().includes(search) ||
        student.email.toLowerCase().includes(search) ||
        student.course.toLowerCase().includes(search)
    );

    list.innerHTML = "";

    if (filteredStudents.length === 0) {
        list.innerHTML =
            '<tr><td colspan="5">No student details found</td></tr>';
        return;
    }

    filteredStudents.forEach(student => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.email)}</td>
            <td>${escapeHTML(student.course)}</td>
            <td>${student.age}</td>
            <td></td>
        `;

        const actionCell = row.lastElementChild;

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.type = "button";
        editButton.onclick = () => editStudent(student._id);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.onclick = () => deleteStudent(student._id);

        actionCell.append(editButton, deleteButton);
        list.appendChild(row);
    });
}

// Safely display text
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Search students
searchInput.addEventListener("input", displayStudents);

// Add or Update student
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const student = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        course: document.getElementById("course").value.trim(),
        age: Number(document.getElementById("age").value)
    };

    if (!student.name || !student.email || !student.course || !student.age) {
        alert("Please fill all student details");
        return;
    }

    try {
        const url = editId ? `${API}/${editId}` : API;
        const method = editId ? "PUT" : "POST";

        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(student)
        });

        if (!response.ok) {
            throw new Error("Unable to save student");
        }

        alert(editId ? "Student Updated Successfully!" :
            "Student Added Successfully!");

        form.reset();
        editId = null;

        document.getElementById("submitButton").textContent =
            "＋ Add Student";

        await loadStudents();

    } catch (error) {
        console.log(error);
        alert("Error saving student. Check backend server.");
    }
});

// Edit student
function editStudent(id) {
    const student = allStudents.find(item => item._id === id);

    if (!student) return;

    document.getElementById("name").value = student.name;
    document.getElementById("email").value = student.email;
    document.getElementById("course").value = student.course;
    document.getElementById("age").value = student.age;

    editId = id;

    document.getElementById("submitButton").textContent =
        "Update Student";

    document.getElementById("add-student").scrollIntoView({
        behavior: "smooth"
    });
}

// Delete student
async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {
        const response = await fetch(`${API}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete student");
        }

        alert("Student Deleted Successfully!");

        await loadStudents();

    } catch (error) {
        console.log(error);
        alert("Error deleting student");
    }
}

// Initial load
loadStudents();
