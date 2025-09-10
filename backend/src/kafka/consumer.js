const { Kafka } = require("kafkajs");
const redisClient = require("../redis/client");
const sendEmail = require("../utils/email");
const dotenv = require("dotenv");

dotenv.config();

const kafka = new Kafka({
  clientId: "streamscape-consumer",
  brokers: ["localhost:9092"], // or from process.env
});

const consumer = kafka.consumer({ groupId: "my-group" });

// Nodemailer transporter (missing in your file)
const nodemailer = require("nodemailer");
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function startConsumer() {
  try {
    await consumer.connect();
    await consumer.subscribe({ topic: "user-signup", fromBeginning: true });

    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        const data = JSON.parse(message.value.toString());
        console.log("📩 Received:", data);

        // Save to Redis
        await redisClient.set(`user:${data.email}`, JSON.stringify(data));

        // Send email
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: data.email,
          subject: "Welcome to StreamScape 🎉",
          text: `Hi ${data.name}, thanks for signing up!`,
        });

        console.log(`✅ Processed and emailed ${data.email}`);
      },
    });
  } catch (err) {
    console.error("❌ Consumer failed:", err);
  }
}

startConsumer();
