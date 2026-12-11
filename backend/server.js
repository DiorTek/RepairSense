
require("dotenv").config();
const express = require("express");
const cors = require("cors");
 
const app = express();
const PORT = process.env.PORT || 3001;

const categoriesRouter = require("./routes/categories");

const requestRouter = require("./routes/requests");

app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
app.use(express.json());

app.get("/", (req, res) => {
    res.send("RepairSense API is running");
});

app.use("/api/categories", categoriesRouter);

app.use("/api/request", requestRouter);

app.listen(PORT, () => {
    console.log(`RepairSense API running at http://localhost:${PORT}`);
});