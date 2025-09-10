const express = require('express');
const app = require('./src/app'); 
const { connectProducer } = require("./src/kafka/producer");
const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await connectProducer(); // ✅ now properly imported
    console.log("Kafka ready");

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
})();  