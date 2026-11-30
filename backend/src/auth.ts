import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import mongoose from "mongoose";

// Better Auth gets its own MongoDB client. The client only connects when it is
// first used, so importing this file works without a database (e.g. in tests).
const client = new mongoose.mongo.MongoClient(
  process.env.MONGODB_URI ?? "mongodb://localhost:27017/flashcards",
);

export const auth = betterAuth({
  // Where users, sessions and accounts are stored
  database: mongodbAdapter(client.db(), { client }),
  // Address of the PAGE (http://localhost:5173), not of the backend
  baseURL: process.env.BETTER_AUTH_URL,
  // Used to sign the session cookie
  secret: process.env.BETTER_AUTH_SECRET,
  // GitHub is the only login method: no passwords, no registration
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID ?? "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
    },
  },
});
