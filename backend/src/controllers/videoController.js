const prisma = require('../prisma'); 

// Upload metadata
// controllers/videoController.js

const getMetadata = async (req, res) => {
  try {
    const { videoId } = req.params;

    // Example: fetch from DB
    const video = await prisma.video.findUnique({
      where: { id: Number(videoId) },
      include: { user: true, playlistVideos: true },
    });

    if (!video) {
      return res.status(404).json({ error: "Video not found" });
    }

    res.json(video);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch metadata" });
  }
};

const getUserVideos = async (req, res) => {
  try {
    const { userId } = req.params;

    const videos = await prisma.video.findMany({
      where: { userId: parseInt(userId) },
      include: { playlistVideos: true }, // include playlist info if needed
    });

    if (!videos.length) {
      return res.status(404).json({ error: "No videos found for this user" });
    }

    res.json(videos);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch user's videos" });
  }
};

const uploadMetadata = async (req, res) => {
  try {
    const { title, url, userId } = req.body;

    const video = await prisma.video.create({
      data: {
        title,
        url,
        userId,
      },
    });

    res.status(201).json(video);
  } catch (error) {
    console.error("❌ Upload error:", error);
    res.status(500).json({ error: "Failed to upload metadata" });
  }
};


module.exports = { getMetadata, uploadMetadata ,getUserVideos };
