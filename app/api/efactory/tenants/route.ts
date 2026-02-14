import { NextResponse } from "next/server";
import { deleteTenant, listTenants, upsertTenant } from "@/lib/efactory/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await listTenants();
  return NextResponse.json({ ok: true, data }, { status: 200 });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const tenant = await upsertTenant(body);
    return NextResponse.json({ ok: true, data: tenant }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message ?? "Bad Request" }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const tenant = await upsertTenant(body);
    return NextResponse.json({ ok: true, data: tenant }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message ?? "Bad Request" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const url = new URL(req.url);
    const id = (url.searchParams.get("id") ?? "").trim();
    const cascade = (url.searchParams.get("cascade") ?? "0") === "1";
    if (!id) return NextResponse.json({ ok: false, error: "id is required" }, { status: 400 });

    const result = await deleteTenant(id, cascade);
    return NextResponse.json({ ok: true, data: result }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message ?? "Bad Request" }, { status: 400 });
  }
}
