import { NextResponse } from "next/server";
import { getAdminSession } from "../../../lib/auth";
import { ensureSchema, getSql } from "../../../lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function authorised() { return Boolean(await getAdminSession()); }
function clean(value: unknown, max = 500) { return String(value ?? "").trim().slice(0, max); }

export async function GET() {
  if (!(await authorised())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT id, enquiry_type AS "enquiryType", full_name AS "fullName", phone, email,
      service, source_page AS "sourcePage", message, status,
      admin_email_status AS "adminEmailStatus",
      customer_email_status AS "customerEmailStatus", email_error AS "emailError",
      created_at AS "createdAt", updated_at AS "updatedAt"
    FROM enquiries
    ORDER BY created_at DESC
  `;
  return NextResponse.json({ enquiries: rows });
}

export async function PATCH(request: Request) {
  if (!(await authorised())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const body = await request.json();
  const id = Number(body.id);
  const status = ["new", "in_progress", "completed"].includes(body.status) ? body.status : "new";
  const fullName = clean(body.fullName, 150), phone = clean(body.phone, 50), email = clean(body.email, 190).toLowerCase();
  const service = clean(body.service || "General enquiry", 190), message = clean(body.message, 5000);
  if (!id || !fullName || !phone || !email.includes("@")) return NextResponse.json({ error: "Please complete all required fields." }, { status: 400 });
  await ensureSchema();
  const sql = getSql();
  const updated = await sql<{ id: number }>`
    UPDATE enquiries
    SET full_name = ${fullName}, phone = ${phone}, email = ${email},
      service = ${service}, message = ${message || null}, status = ${status},
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING id
  `;
  if (!updated.length) return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await authorised())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Invalid enquiry." }, { status: 400 });
  await ensureSchema();
  const sql = getSql();
  const deleted = await sql<{ id: number }>`DELETE FROM enquiries WHERE id = ${id} RETURNING id`;
  if (!deleted.length) return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
