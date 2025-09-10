// src/app.js
const express =  require("express");
const cors = require("cors");
const morgan = require("morgan");
const pool = require("./configs/db.js");
const app = express();
const authRoutes = require('./routes/authRoutes');
const rateLimit = require('express-rate-limit');

const videoRoutes = require('./routes/videoRoutes');
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));
const uploadRoutes = require("./routes/uploadRoutes");
const { consumers } = require("nodemailer/lib/xoauth2/index.js");
// app.js
require("./kafka/consumer");

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100,
  message: 'Too many requests, try again later'
});
app.use(limiter);

app.use('/api/videos', videoRoutes);
app.use('/api/auth', authRoutes);
app.use("/api/upload", uploadRoutes);
app.get('/', async (req, res) => {
  const result = await pool.query('SELECT NOW()');
  res.send(`StreamSpace API running ✅ - Time: ${result.rows[0].now}`);
});
module.exports = app;
