import { NextResponse } from "next/server";
import { deleteFactory, listFactories, listFactoriesByTenant, upsertFactory } from "@/lib/efactory/storage";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const tenant = (url.searchParams.get("tenant") ?? "").trim();

  const data = tenant ? await listFactoriesByTenant(tenant) : await listFactories();
  return NextResponse.json({ ok: true, data }, { status: 200 });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const factory = await upsertFactory(body);
    return NextResponse.json({ ok: true, data: factory }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message ?? "Bad Request" }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const factory = await upsertFactory(body);
    return NextResponse.json({ ok: true, data: factory }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message ?? "Bad Request" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const url = new URL(req.url);
    const id = (url.searchParams.get("id") ?? "").trim();
    if (!id) return NextResponse.json({ ok: false, error: "id is required" }, { status: 400 });

    const result = await deleteFactory(id);
    return NextResponse.json({ ok: true, data: result }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message ?? "Bad Request" }, { status: 400 });
  }
}
