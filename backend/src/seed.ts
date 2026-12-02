// Fills the database with example cards for one user. Run it with:
//   npm run seed                  (if there is only one user)
//   npm run seed -- "Your Name"   (name or email of the user)
// Running it twice is safe: cards that already exist are skipped.
import mongoose from "mongoose";
import { CardModel } from "./cardModel.js";
import { connectDb } from "./db.js";
import { sampleCards } from "./sampleCards.js";

await connectDb();

// Better Auth stores its users in the "user" collection
const users = await mongoose.connection.collection("user").find().toArray();
const wanted = process.argv[2]?.toLowerCase();

const matches = wanted
  ? users.filter(
      (user) =>
        String(user.name).toLowerCase() === wanted ||
        String(user.email).toLowerCase() === wanted,
    )
  : users;

if (matches.length !== 1) {
  console.log(
    matches.length === 0
      ? "No matching user found. Log in to the app once first."
      : "More than one user found. Say which one: npm run seed -- \"Name or email\"",
  );
  console.log("Users:", users.map((user) => user.name).join(", "));
  await mongoose.disconnect();
  process.exit(1);
}

const user = matches[0];
// The owner of a card is the user id as a string, the same as in the session
const owner = String(user._id);

let created = 0;
for (const card of sampleCards) {
  const exists = await CardModel.exists({ owner, question: card.question });
  if (exists) continue;

  await CardModel.create({ ...card, owner });
  created += 1;
}

console.log(
  `Done for ${user.name}: ${created} cards created, ${sampleCards.length - created} already existed.`,
);
await mongoose.disconnect();
