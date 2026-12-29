// Runs the API with its own database in backend/.localdb: no Atlas account or .env needed
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

const folder = fileURLToPath(new URL("../.localdb", import.meta.url));
const dbPath = path.join(folder, "data");
const secretFile = path.join(folder, "secret");

fs.mkdirSync(dbPath, { recursive: true });
if (!fs.existsSync(secretFile)) fs.writeFileSync(secretFile, crypto.randomBytes(32).toString("hex"));
process.env.JWT_SECRET = fs.readFileSync(secretFile, "utf8");

const [{ createApp }, { connectDatabase }, { env }] = await Promise.all([
  import("../src/app.js"),
  import("../src/config/database.js"),
  import("../src/config/env.js"),
]);

const mongod = await MongoMemoryServer.create({ instance: { dbPath, storageEngine: "wiredTiger" } });
await connectDatabase(mongod.getUri("best-places"));

const stop = async (code = 0) => {
  await mongoose.disconnect();
  await mongod.stop({ doCleanup: false });
  process.exit(code);
};

const server = createApp().listen(env.port, (error) => {
  if (!error) return console.log(`API ready on http://localhost:${env.port}, using the local database`);
  const busy = error.code === "EADDRINUSE";
  console.error(busy ? `Port ${env.port} is in use. Stop the other server first.` : error.message);
  stop(1);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    server.close();
    stop();
  });
}
