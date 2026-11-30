import { app } from "./app.js";

// Use the PORT environment variable if set, otherwise default to 3001.
const port = process.env.PORT ?? 3001;

// Only this file starts the server; app.ts just defines it.
app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
