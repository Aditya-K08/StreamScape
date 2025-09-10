// src/kafka/producer.js
const { Kafka } = require("kafkajs");
const redisClient = require("../redis/client");
const sendEmail = require("../utils/email");
const { PrismaClient } = require('../generated/prisma');


const prisma = new PrismaClient();

const kafka = new Kafka({
  clientId: "streamscape-backend",
  brokers: ["localhost:9092"], // change if not local
});

const producer = kafka.producer();

const connectProducer = async () => {
  if (!producer._isConnected) {
    await producer.connect();
    producer._isConnected = true;
  }
};

const publishEvent = async (topic, message) => {
  if (!producer._isConnected) {
    throw new Error("Producer not connected");
  }

  // 1. Publish to Kafka
  await producer.send({
    topic,
    messages: [{ value: JSON.stringify(message) }],
  });

  // 2. Store in Redis
  const eventKey = `event:${Date.now()}`;
  await redisClient.set(eventKey, JSON.stringify(message));
  console.log(`📦 Stored event in Redis: ${eventKey}`);

  // 3. Fetch user email via Prisma and send notification
  if (message.userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: parseInt(message.userId, 10) }, // ✅ fixed
      });

      if (user && user.email) {
        await sendEmail(
          user.email,
          "New Event Notification",
          `Hello ${user.name || "User"}, we received your event: ${JSON.stringify(message)}`
        );
        console.log(`📧 Email sent to ${user.email}`);
      } else {
        console.log("⚠️ No user or email found for userId:", message.userId);
      }
    } catch (err) {
      console.error("❌ Error fetching user or sending email:", err);
    }
  }
};

module.exports = { producer, connectProducer, publishEvent };
