
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const pool = require("./db");

const categoriesRouter = require("./routes/categories");
const requestsRouter = require("./routes/requests");
const upload = require("./routes/upload");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173"
}));

app.use(express.json());

app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// API health check
app.get("/", (req, res) => {
    res.send("RepairSense API is running");
});

// Database health check
app.get("/api/health/db", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.json({
            status: "success",
            message: "MySQL database connected"
        });
    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            status: "error",
            message: "Database connection failed"
        });
    }
});

// API routes
app.use("/api/categories", categoriesRouter);
app.use("/api/requests", requestsRouter);

// Photo upload
app.post("/api/upload", upload.single("photo"), (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            error: "No photo uploaded"
        });
    }

    res.status(201).json({
        photo: `/uploads/${req.file.filename}`
    });
});

// Error handler
app.use((error, req, res, next) => {
    console.error(error.message);

    res.status(400).json({
        error: error.message
    });
});

app.listen(PORT, () => {
    console.log(`RepairSense API running at http://localhost:${PORT}`);
});
