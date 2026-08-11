const path = require("node:path");
const { migrate } = require("drizzle-orm/neon-http/migrator");
const { db } = require("../lib/db");

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  await migrate(db, { migrationsFolder: path.join(__dirname, "..", "migrations") });
  console.log("Database migrations are current");
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
