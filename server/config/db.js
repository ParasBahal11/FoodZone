const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is missing in server/.env");

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000
  });

  console.log("MongoDB connected");
}

module.exports = connectDB;
