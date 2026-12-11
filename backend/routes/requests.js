
const express = require("express");
const pool = require("../db");

const router = express.Router();

const STATUSES = ["Pending", "In Progress", "Resolved"];
const PRIORITIES = [1, 2, 3];

// SELECT REQUESTS
const SELECT_REQUEST = `
    SELECT
        t.ticket_id,
        t.title,
        t.description,
        t.location,
        t.status,
        t.priority_id,
        t.category_id,
        t.user_id,
        c.category_name AS category,
        t.photo,
        t.created_at
    FROM ticket AS t
    JOIN category c ON c.category_id = t.category_id
`;

// VALIDATION FUNCTION
function validate(body) {
    const title = (body.title || "").trim();
    const location = (body.location || "").trim();
    const description = (body.description || "").trim();
    const status = body.status || "Pending";
    const priority_id = Number(body.priority_id);
    const category_id = Number(body.category_id);
    const user_id = Number(body.user_id);

    if (!title || !location)
        return { error: "Title and location are required" };

    if (title.length > 120)
        return { error: "Title is too long (max 120)" };

    if (!STATUSES.includes(status))
        return { error: "Invalid status" };

    if (!PRIORITIES.includes(priority_id))
        return { error: "Invalid priority" };

    if (!Number.isInteger(category_id) || category_id < 1)
        return { error: "Choose a category" };

    if (!Number.isInteger(user_id) || user_id < 1)
        return { error: "Invalid user ID" };

    return {
        data: {
            title,
            location,
            description,
            status,
            priority_id,
            category_id,
            user_id,
            photo: body.photo || null
        }
    };
}

// CREATE NEW REQUEST
router.post("/", async (req, res) => 
    {
    
        const {error, data} = validate(req.body);

        if (error) 
            {   
             return res.status(400).json({error });
            }

        try 
            {    
                const [result] = await pool.query 
                (
                "INSERT INTO ticket (title, description, location, status, priority_id, category_id, user_id, photo) VALUES (?, ?, ?, ?, ?, ?, ?)",
                [data.title, data.description, data.location, data.status, data.priority_id, data.category_id, data.user_id, data.photo]
                );
                const[rows] = await pool.query(SELECT_REQUEST + " WHERE t.ticket_id = ?", [result.insertId]);
                res.status(201).json(rows[0]);   
            } 
        catch (error)
            {
                console.error("Create Request Error:", error);

                res.status(500).json(
                    {
                        error: "Could not create request",
                        details: error.message
                    });
            }   
    }); 

// GET ALL REQUESTS WITH FILTERS
router.get("/", async (req, res) => {
    try {
        const where = [];
        const values = [];

        if (req.query.status) {
            where.push("t.status = ?");
            values.push(req.query.status);
        }

        if (req.query.search) {
            where.push(
                "(t.title LIKE ? OR t.location LIKE ?)"
            );

            values.push(
                `%${req.query.search}%`,
                `%${req.query.search}%`
            );
        }

        let sql = SELECT_REQUEST;

        if (where.length > 0) {
            sql += " WHERE " + where.join(" AND ");
        }

        sql += " ORDER BY t.category_id DESC";

        const [rows] = await pool.query(sql, values);

        res.json(rows);

    } catch (error) {
        console.error("Request Error:", error);

        res.status(500).json({
            error: "Could not load requests",
            details: error.message
        });
    }
});

// GET REQUEST BY ID
router.get("/:id", async (req, res) => {
    try {
        const [rows] = await pool.query(
            SELECT_REQUEST + " WHERE t.ticket_id = ?",
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                error: "Request not found"
            });
        }

        res.json(rows[0]);

    } catch (error) {
        console.error("Get Request Error:", error);

        res.status(500).json({
            error: "Could not load request",
            details: error.message
        });
    }
});

// UPDATE a request
router.put("/:id", async (req, res) => 
    {
        const { error, data } = validate(req.body);

        if (error) {
            return res.status(400).json({ error });
        }

        try 
            {
                const fields = 
                [
                    data.title, 
                    data.description, 
                    data.location, 
                    data.user_id, 
                    data.status, 
                    data.priority_id,
                    data.category_id,
                    data.photo
                ];   
                let sql = "UPDATE requests SET title = ?, description = ?, location = ?, status = ?, priority_id = ?, category_id = ?, user_id = ?, photo = ?"; 
                sql += " WHERE ticket_id = ?";
                fields.push(req.params.ticket_id);

                const[result] = await pool.query(sql, fields);
                if(result.affectedRows === 0) 
                {
                    return res.status(404).json({ error: "Request not found"});
                } 
            } catch (err) 
                {
                    console.error(err);
                    res.status(500).json({ error: "Could not update the request." });
                }  
    });    

    
// Delete a request
router.delete("/:id", async (req, res) => {
    try {
        const [result] = await pool.query(
            "DELETE FROM ticket WHERE ticket_id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: "Request not found"
            });
        }

        return res.status(204).end();

    } catch (error) {
        console.error("Delete request error:", error);
        return res.status(500).json({
            error: "Internal Server Error"
        });
    }
});


module.exports = router;
