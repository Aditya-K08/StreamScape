const express = require('express');
const router = express.Router();
const { uploadMetadata, getMetadata,getUserVideos } = require('../controllers/videoController');

// Upload video metadata
router.post('/upload', uploadMetadata);

// Fetch metadata by videoId
router.get('/:videoId', getMetadata);
router.get("/user/:userId", getUserVideos);
module.exports = router;
