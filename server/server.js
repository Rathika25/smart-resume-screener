const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./db");
const resumeRoutes = require("./routes/resumeRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/resumes", resumeRoutes);

connectDB();

app.get("/", (req, res) => {
  res.json({
    message: "Smart Resume Screener API is running!"
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});