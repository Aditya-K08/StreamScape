
User (Frontend)
   │
   │ Upload Video (title + file + userId)
   ▼
Backend API (Node.js + Express)
   │
   │ Receives multipart/form-data
   │ Saves metadata in Postgres (title, userId)
   │ Uploads file to Supabase Storage (bucket: "videos")
   ▼
Supabase Storage
   │
   │ Stores the actual video file
   │ Generates public URL (or signed URL)
   ▼
PostgreSQL (via Prisma)
   │
   │ Stores metadata:
   │ - title
   │ - url (Supabase public URL)
   │ - userId (foreign key)
   │ - createdAt, updatedAt
   ▼
Frontend / API Consumer
   │
   │ Fetch metadata via GET /api/videos/:id
   │ Receives title, url, userId, timestamps
   │
   │ Use `url` to stream video directly from Supabase



                                 +----------------+
                                 |     Client     |
                                 | (Web / Mobile)|
                                 +-------+--------+
                                         |
                                         v
                               +--------------------+
                               |    API Gateway     |
                               |  (Node.js/Express)|
                               +--------+-----------+
                                        |
        +-------------------------------+-------------------------------+
        |                               |                               |
        v                               v                               v
+----------------+              +----------------+               +----------------+
| Video Metadata |              | Video Upload   |               | Auth / User    |
| Service        |              | Service        |               | Service        |
| Node.js + PG   |              | Node.js + S3   |               | Node.js + PG   |
+----------------+              +--------+-------+               +----------------+
                                        |
                                        v
                               +----------------+
                               |  Supabase S3   |
                               | (Video Storage)|
                               +--------+-------+
                                        |
                                        v
                               +----------------+
                               |   Kafka Bus    |
                               | (Event Stream) |
                               +--------+-------+
                                        |
      +-------------------------+-------+--------+---------------------+
      |                         |                |                     |
      v                         v                v                     v
+-------------+         +---------------+  +---------------+     +---------------+
| Transcoding |         | Recommendation|  | Comments/Like |     | Analytics /   |
| Service     |         | Service       |  | Service       |     | Trending      |
| C++ + FFmpeg|         | Python + Redis|  | Node.js +    |     | Kafka + Redis |
|             |         |               |  | MongoDB      |     |               |
+-------------+         +---------------+  +---------------+     +---------------+
      |                       |                   |                     |
      v                       v                   |                     |
+-------------+                 |                  |                     |
| Supabase S3 |                 |                  |                     |
| (Transcoded |                 |                  |                     |
| Video Files)|                 |                  |                     |
+-------------+                 |                  |                     |
                                v                  v                     v
                           +------------+      +--------+          +---------+
                           | Redis Cache|      | MongoDB|          | Postgres|
                           +------------+      +--------+          +---------+
                                |
                                v
                         Real-time Trending / Recommendations
