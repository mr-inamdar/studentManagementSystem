require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const { connectDatabase } = require("./db");
const studentRoute = require("./routes/studentRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, "../Frontend")));

// Health check endpoint
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Student Management API is running."
    });
});

// API routes
app.use("/api", studentRoute);

if (require.main === module) {
    connectDatabase().then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running at the Port Number: ${PORT}`);
        });
    });
}

module.exports = app;


// API routes
app.use("/api", studentRoute);

if (require.main === module) {
    connectDatabase().then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running at the Port Number: ${PORT}`);
        });
    });
}

module.exports = app;