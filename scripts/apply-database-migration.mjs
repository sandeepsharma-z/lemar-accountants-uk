import fs from "node:fs";
import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not configured");

const source = fs.readFileSync(
  "netlify/database/migrations/0001_initial-lemar-schema/migration.sql",
  "utf8",
);
const statements = source
  .split(";")
  .map(statement => statement.trim())
  .filter(Boolean);

const sql = neon(connectionString);
for (const statement of statements) {
  await sql.query(statement);
}

console.log(`Applied ${statements.length} schema statements.`);
