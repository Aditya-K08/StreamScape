const express = require("express");
const router = express.Router();
const { upload, uploadVideo } = require("../controllers/uploadController");

// POST /api/upload/video
router.post("/video", upload.single("file"), uploadVideo);

module.exports = router;
