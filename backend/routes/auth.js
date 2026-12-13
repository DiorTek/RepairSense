const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
const SIGNUP_ROLES = ["Student", "Faculty"]; // admin can never be chosen at signup

router.post("/signup", async (req, res) => {
    try {
        const full_name = (req.body.name || "").trim();
        const email = (req.body.email || "").trim().toLowerCase();
        const password = req.body.password || "";
        const role = req.body.role;
        const department = (req.body.department || "").trim();

        if (!full_name || !email) {
            return res.status(400).json({ error: "Name and email are required" });
        }
        if (password.length < 8 ) {
            return res.status(400).json({ error: "Password must be at least 8 characters" });
        }
        if (!SIGNUP_ROLES.includes(role)) {
            return res.status(400).json({ error: "Invalid role" });
        }

        const [exists] = await pool.query("SELECT user_id FROM user WHERE email = ?", [email]);
        if (exists.length > 0) {
            return res.status(409).json({ error: "Email already registered" });
        }

        const hash = await bcrypt.hash(password, 10);
        const [result] = await pool.query(
            "INSERT INTO user (full_name, email, password_hash, role, department) VALUES (?, ?, ?, ?, ?)",
            [full_name, email, hash, role, department]
        );

        req.session.userId = result.insertId;
        res.status(201).json({ user_id: result.insertId, full_name, email, role, department });
    } catch (err) {
        console.error("Signup Error:", err);
        res.status(500).json({ error: "Could not create account" });
    }
});

router.post("/login", async (req, res) => {
    try {
        const email = (req.body.email || "").trim().toLowerCase();
        const password = req.body.password || "";

        const [rows] = await pool.query(
            "SELECT user_id, full_name, email, role, department, password_hash FROM user WHERE email = ?",
            [email]
        );

        const user = rows[0];
        if (!user || !user.password_hash || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ error: "Incorrect email or password" });
        }

        req.session.userId = user.user_id;
        delete user.password_hash;
        res.json(user);
    } catch (err) {
        console.error("Login Error:", err);
        res.status(500).json({ error: "Could not log in" });
    }
});

router.patch("/me", requireAuth, async (req, res) => {
    const { full_name, email, currentPassword, newPassword = "" } = req.body || {};
    const name = typeof full_name === "string" ? full_name.trim() : "";
    const address = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!name || name.length > 45 || address.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
        return res.status(400).json({ error: "Enter a name and valid email address." });
    }
    if (typeof currentPassword !== "string" || !currentPassword) {
        return res.status(400).json({ error: "Enter your current password." });
    }
    if (typeof newPassword !== "string" || (newPassword && (newPassword.length < 8 || bcrypt.truncates(newPassword)))) {
        return res.status(400).json({ error: "Use at least 8 characters and at most 72 bytes for your new password." });
    }
    try {
        const id = req.user.user_id;
        const [[account]] = await pool.execute("SELECT password_hash FROM user WHERE user_id = ?", [id]);
        if (!account?.password_hash || !(await bcrypt.compare(currentPassword, account.password_hash))) {
            return res.status(403).json({ error: "Current password is incorrect." });
        }
        const hash = newPassword ? await bcrypt.hash(newPassword, 10) : account.password_hash;
        const [result] = await pool.execute(
            "UPDATE user SET full_name = ?, email = ?, password_hash = ? WHERE user_id = ? AND password_hash = ?",
            [name, address, hash, id, account.password_hash]
        );
        if (!result.affectedRows) {
            return res.status(409).json({ error: "Your account changed. Please sign in again." });
        }
        res.json({ ...req.user, full_name: name, email: address });
    } catch (err) {
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ error: "That email is already registered." });
        }
        console.error("Account update failed", err.code || err.name);
        res.status(500).json({ error: "Could not save account settings." });
    }
});

router.post("/logout", (req, res) => {
    req.session.destroy(() => {
        res.clearCookie("connect.sid");
        res.status(204).end();
    });
});

router.get("/me", requireAuth, (req, res) => {
    res.json(req.user);
});

module.exports = router;