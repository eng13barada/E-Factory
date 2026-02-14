import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(req: Request) {
  const body = await req.json();

  // Prototype storage (local dev only)
  const dir = path.join(process.cwd(), "data");
  const file = path.join(dir, "efactory_custom_actions.json");

  try {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const current = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8") || "[]") : [];
    current.push({ ...body, created_at: new Date().toISOString(), status: "submitted" });
    fs.writeFileSync(file, JSON.stringify(current, null, 2), "utf8");
  } catch (e: any) {
    return new NextResponse(`Storage failed: ${e?.message || e}`, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
