const multer = require("multer");
const prisma = require("../prisma"); 
const supabase = require("../configs/supabase");
const { publishEvent } = require("../kafka/producer");
const upload = multer({ storage: multer.memoryStorage() });


const uploadVideo = async (req, res) => {
  try {
    console.log("req.body:", req.body);
    const { title, userId } = req.body;
    const file = req.file;
    console.log(req.file);
    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Generate a unique filename
    const fileName = `user-${userId}/${Date.now()}-${file.originalname}`;
    console.log(fileName);
    // Upload to Supabase storage
    const { data, error } = await supabase.storage
      .from("videos") // bucket name in Supabase
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
      });

    if (error) throw error;

    // Get public URL
    const { data: publicUrl } = supabase.storage
      .from("videos")
      .getPublicUrl(fileName);

    // Save metadata in Postgres
    const video = await prisma.video.create({
      data: {
        title,
        url: publicUrl.publicUrl,
        userId: parseInt(userId),
      },
    });
    await publishEvent("video.uploaded", { videoId: video.id, userId, url: video.url });
    res.status(201).json({
      message: "Video uploaded successfully",
      video,
    });
  } catch (err) {
    console.error("Upload Error:", err);
    res.status(500).json({ error: "Failed to upload video" });
  }
};


module.exports = { upload, uploadVideo };
