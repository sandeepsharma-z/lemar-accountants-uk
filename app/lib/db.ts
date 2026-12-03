import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

declare global {
  var lemarSchemaReady: Promise<void> | undefined;
  var lemarSql: NeonQueryFunction<false, false> | undefined;
}

function getSql(): NeonQueryFunction<false, false> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured");
  if (!global.lemarSql) global.lemarSql = neon(connectionString);
  return global.lemarSql;
}

export function dbQuery<T = Record<string, unknown>>(
  strings: TemplateStringsArray,
  ...params: unknown[]
) {
  return getSql()(strings, ...params) as Promise<T[]>;
}

async function initialiseAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_INITIAL_PASSWORD;
  if (!email || !password) return;

  const existing = await dbQuery<{ id: number }>`
    SELECT id FROM admin_users WHERE email = ${email} LIMIT 1
  `;
  if (existing.length) return;

  const passwordHash = await bcrypt.hash(password, 12);
  await dbQuery`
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
