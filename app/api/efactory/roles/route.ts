import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";

type Role = { id: string; tenantId: string; name: string; permissions: string[]; status: string };

const filePath = path.join(process.cwd(), "data", "efactory", "roles.json");

async function readAll(): Promise<Role[]> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const j = JSON.parse(raw);
    return Array.isArray(j) ? j : [];
  } catch {
    return [];
  }
}

async function writeAll(items: Role[]) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(items, null, 2), "utf8");
}

export async function GET() {
  const data = await readAll();
  return NextResponse.json({ ok: true, data });
}

export async function POST(req: Request) {
  const body = (await req.json()) as Partial<Role>;
  const id = String(body.id || "").trim();
  const tenantId = String(body.tenantId || "").trim();
  const name = String(body.name || "").trim();
  const permissions = Array.isArray(body.permissions) ? body.permissions.map(x => String(x).trim()).filter(Boolean) : [];
  const status = String(body.status || "active").trim();

  if (!id || !tenantId || !name) {
    return NextResponse.json({ ok: false, error: "id, tenantId, name are required" }, { status: 400 });
  }

  const all = await readAll();
  const idx = all.findIndex(r => r.id === id && r.tenantId === tenantId);

  const item: Role = { id, tenantId, name, permissions, status };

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
  const next = all.filter(r => !(r.id === id && r.tenantId === tenantId));
  await writeAll(next);

  return NextResponse.json({ ok: true, data: { id, tenantId } });
}
