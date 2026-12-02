
const express = require("express");
const cors = require("cors");
const connectDB = require("./db");
const Student = require("./models/Student");

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

// Add Student
app.post("/students", async (req, res) => {
    const student = await Student.create(req.body);
    res.json(student);
});

// View Students
app.get("/students", async (req, res) => {
    const students = await Student.find();
    res.json(students);
});

// Update Student
app.put("/students/:id", async (req, res) => {
    const student = await Student.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
    );
    res.json(student);
});

// Delete Student
app.delete("/students/:id", async (req, res) => {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: "Student Deleted Successfully" });
});

app.get("/", (req, res) => {
    res.send("Student Management System Backend Running");
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});
