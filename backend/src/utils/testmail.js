const nodemailer = require("nodemailer");
require("dotenv").config({ path: __dirname + "/../../.env" });
console.log("EMAIL_USER:", process.env.EMAIL_USER);
console.log("EMAIL_PASS:", process.env.EMAIL_PASS ? "Loaded ✅" : "Missing ❌");

async function testEmail() {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail", // simple config for Gmail
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      logger: true,
      debug: true,
    });

    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: "conceptayush488@gmail.com",
      subject: "SMTP Test Email ✅",
      text: "Hello! This is a test email to check if SMTP is working.",
    });

    console.log("✅ Email sent: ", info.messageId);
  } catch (err) {
    console.error("❌ Error sending email: ", err);
  }
}

testEmail();
