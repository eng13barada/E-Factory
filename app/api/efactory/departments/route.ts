import { NextResponse } from "next/server";
import path from "path";
import { promises as fs } from "fs";

type DeptStatus = "active" | "inactive";

type Department = {
  id: string;
  tenantId: string;
  factoryId: string;
  name: string;
  status: DeptStatus;
  createdAt: string;
  updatedAt: string;
};

const FILE = path.join(process.cwd(), "data", "efactory.departments.json");

async function readDb(): Promise<{ departments: Department[] }> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    const parsed = JSON.parse(raw || "{}");
    if (!parsed.departments) parsed.departments = [];
    return parsed;
  } catch {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    const init = { departments: [] as Department[] };
    await fs.writeFile(FILE, JSON.stringify(init, null, 2), "utf8");
    return init;
  }
}

async function writeDb(db: { departments: Department[] }) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(db, null, 2), "utf8");
}

function ok(data: unknown) {
  return NextResponse.json({ ok: true, data });
}

function bad(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status });
}

function norm(v: unknown) {
  return String(v ?? "").trim();
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const tenant = norm(searchParams.get("tenant") ?? searchParams.get("tenantId") ?? "");
  const factory = norm(searchParams.get("factory") ?? searchParams.get("factoryId") ?? "");

  const db = await readDb();
  let items = db.departments ?? [];

  if (tenant) items = items.filter((d) => d.tenantId === tenant);
  if (factory) items = items.filter((d) => d.factoryId === factory);

  items = items.sort((a, b) => a.id.localeCompare(b.id));
  return ok(items);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return bad("Invalid JSON body");

  const id = norm(body.id);
  const tenantId = norm(body.tenantId ?? body.tenant);
  const factoryId = norm(body.factoryId ?? body.factory);
  const name = norm(body.name);
  const status: DeptStatus = body.status === "inactive" ? "inactive" : "active";

  if (!id || !tenantId || !factoryId || !name) {
    return bad("Missing required fields: id, tenantId, factoryId, name");
  }

  const db = await readDb();
  const now = new Date().toISOString();

  const idx = (db.departments ?? []).findIndex(
    (d) => d.id === id && d.tenantId === tenantId && d.factoryId === factoryId
  );

  if (idx >= 0) {
    db.departments[idx] = { ...db.departments[idx], name, status, updatedAt: now };
  } else {
    db.departments.push({ id, tenantId, factoryId, name, status, createdAt: now, updatedAt: now });
  }

  await writeDb(db);
  return ok(true);
}

export async function PUT(req: Request) {
  // نفس POST (Update)
  return POST(req);
}

export async function DELETE(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return bad("Invalid JSON body");

  const id = norm(body.id);
  const tenantId = norm(body.tenantId ?? body.tenant);
  const factoryId = norm(body.factoryId ?? body.factory);

  if (!id || !tenantId || !factoryId) {
    return bad("Missing required fields: id, tenantId, factoryId");
  }

  const db = await readDb();
  const before = db.departments.length;

  db.departments = db.departments.filter(
    (d) => !(d.id === id && d.tenantId === tenantId && d.factoryId === factoryId)
  );

  const removed = before !== db.departments.length;
  await writeDb(db);
  return ok(removed);
}
