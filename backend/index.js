const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./src/config/db");

dotenv.config();
connectDB();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

// Routes
app.use("/api/auth",      require("./src/routes/auth.routes"));
app.use("/api/employees", require("./src/routes/employee.routes"));
app.use("/api/payroll",   require("./src/routes/payroll.routes"));

app.get("/", (req, res) => res.json({ message: "KhaataAI API running" }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`KhaataAI server running on port ${PORT}`));
