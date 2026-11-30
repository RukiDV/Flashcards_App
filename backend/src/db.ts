import mongoose from "mongoose";

// Opens the connection to MongoDB. Called once when the server starts.
export async function connectDb() {
  const uri = process.env.MONGODB_URI;

  // Fail early with a clear message instead of a confusing mongoose error
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Check backend/.env");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");
}
