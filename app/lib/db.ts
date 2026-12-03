import { getDatabase } from "@netlify/database";
import bcrypt from "bcryptjs";

declare global {
  var lemarSchemaReady: Promise<void> | undefined;
}

export function getSql() {
  return getDatabase().sql;
}

async function initialiseAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_INITIAL_PASSWORD;
  if (!email || !password) return;

  const sql = getSql();
  const existing = await sql<{ id: number }>`
    SELECT id FROM admin_users WHERE email = ${email} LIMIT 1
  `;
  if (existing.length) return;

  const passwordHash = await bcrypt.hash(password, 12);
  await sql`
    INSERT INTO admin_users (email, password_hash)
    VALUES (${email}, ${passwordHash})
    ON CONFLICT (email) DO NOTHING
  `;
}

export function ensureSchema() {
  if (!global.lemarSchemaReady) {
    global.lemarSchemaReady = initialiseAdmin().catch(error => {
      global.lemarSchemaReady = undefined;
      throw error;
    });
  }
  return global.lemarSchemaReady;
}
