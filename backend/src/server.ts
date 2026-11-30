import { app } from "./app.js";
import { connectDb } from "./db.js";

// Use the PORT environment variable if set, otherwise default to 3001.
const port = process.env.PORT ?? 3001;

// Connect to the database first, then start accepting requests.
await connectDb();

// Only this file starts the server; app.ts just defines it.
app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
