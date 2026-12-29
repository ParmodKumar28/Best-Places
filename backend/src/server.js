import { createApp } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env, requireEnv } from "./config/env.js";

requireEnv("db", "jwtSecret");

try {
  await connectDatabase(env.db);
} catch (error) {
  console.error(`Could not connect to the database: ${error.message}`);
  console.error("Check DB in backend/.env, or run `npm run dev:local` to use a database on this computer.");
  process.exit(1);
}

createApp().listen(env.port, () => console.log(`API ready on http://localhost:${env.port}`));
