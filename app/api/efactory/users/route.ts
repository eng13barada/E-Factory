import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";

type User = { id: string; tenantId: string; name: string; email: string; roleIds: string[]; status: string };

const filePath = path.join(process.cwd(), "data", "efactory", "users.json");

async function readAll(): Promise<User[]> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const j = JSON.parse(raw);
    return Array.isArray(j) ? j : [];
  } catch {
    return [];
  }
}

async function writeAll(items: User[]) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(items, null, 2), "utf8");
}

export async function GET() {
  const data = await readAll();
  return NextResponse.json({ ok: true, data });
}

export async function POST(req: Request) {
  const body = (await req.json()) as Partial<User>;
  const id = String(body.id || "").trim();
  const tenantId = String(body.tenantId || "").trim();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const roleIds = Array.isArray(body.roleIds) ? body.roleIds.map(x => String(x).trim()).filter(Boolean) : [];
  const status = String(body.status || "active").trim();

  if (!id || !tenantId || !name) {
    return NextResponse.json({ ok: false, error: "id, tenantId, name are required" }, { status: 400 });
  }

  const all = await readAll();
  const idx = all.findIndex(u => u.id === id && u.tenantId === tenantId);

  const item: User = { id, tenantId, name, email, roleIds, status };

  if (idx >= 0) all[idx] = item;
  else all.push(item);

  all.sort((a, b) => (a.tenantId + ":" + a.id).localeCompare(b.tenantId + ":" + b.id));
  await writeAll(all);

  return NextResponse.json({ ok: true, data: item });
}

export async function DELETE(req: Request) {
  let id = "";
  let tenantId = "";

  try {
    const body = await req.json();
    id = String(body?.id || "").trim();
    tenantId = String(body?.tenantId || "").trim();
  } catch {
    const url = new URL(req.url);
    id = (url.searchParams.get("id") || "").trim();
    tenantId = (url.searchParams.get("tenantId") || "").trim();
  }

  if (!id || !tenantId) {
    return NextResponse.json({ ok: false, error: "id and tenantId are required" }, { status: 400 });
  }

  const all = await readAll();
  const next = all.filter(u => !(u.id === id && u.tenantId === tenantId));
  await writeAll(next);

  return NextResponse.json({ ok: true, data: { id, tenantId } });
}
