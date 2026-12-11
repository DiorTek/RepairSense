
const express = require("express");
const pool = require("../db");

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT category_id, category_name
            FROM category
            ORDER BY category_id
        `);

        res.json(rows);

    } catch (error) {
        console.error("Category error:", error);

        res.status(500).json({
            error: "Could not load categories"
        });
    }
});

module.exports = router;                                                                                                                                     