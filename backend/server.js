// server.js
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const noteRoutes = require("./routes/noteRoutes");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO = process.env.MONGO_URI;

// Connect to MongoDB
mongoose
  .connect(MONGO, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) =>
    console.error("MongoDB connection error →", err.message)
  );

// Use the routes
app.use("/api/notes", noteRoutes);

// Health check
app.get("/", (req, res) => {
  res.send("Giardino backend is running (MongoDB mode)");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// then for notes routes:
const authMiddleware = require('./middleware/auth');
const notesRouter = require('./routes/notes'); // your existing
app.use('/api/notes', authMiddleware, notesRouter);
