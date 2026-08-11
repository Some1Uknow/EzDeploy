require("dotenv").config();

module.exports = {
  out: "./migrations",
  schema: "./lib/schema.js",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL || "" },
};
