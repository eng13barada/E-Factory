import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_TENANT,
  DEFAULT_FACTORY,
  listWorkflow,
  listApprovals,
  createRequest,
  decideApproval,
} from "@/app/efactory/_lib/workflow";

export const dynamic = "force-dynamic";

function qp(req: NextRequest, k: string) {
  return req.nextUrl.searchParams.get(k) || "";
}

export async function GET(req: NextRequest) {
  try {
    const tenantId = qp(req, "tenant") || DEFAULT_TENANT;

    const mode = qp(req, "mode") || "dept"; // "dept" | "admin"
    if (mode === "admin") {
      const status = (qp(req, "status") || "any") as any;
      const out = listApprovals({ tenantId, status });
      return NextResponse.json({ ok: true, mode, ...out }, { status: 200 });
    }

    const deptId = qp(req, "dept") || "";
    const status = (qp(req, "status") || "any") as any;

    const out = listWorkflow({ tenantId, deptId: deptId || undefined, status });
    return NextResponse.json({ ok: true, mode, ...out }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "GET failed" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const tenantId = (body?.tenantId || DEFAULT_TENANT) as string;
    const factoryId = (body?.factoryId || DEFAULT_FACTORY) as string;
    const deptId = (body?.deptId || "general") as string;

    const title = (body?.title || "") as string;
    const text = (body?.body || "") as string;
    const priority = (body?.priority || "med") as any;

    const out = createRequest({ tenantId, factoryId, deptId, title, body: text, priority });
    return NextResponse.json({ ok: true, ...out }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "POST failed" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const tenantId = (body?.tenantId || DEFAULT_TENANT) as string;
    const approvalId = (body?.approvalId || "") as string;
    const decision = (body?.decision || "") as "approve" | "reject";
    const reason = (body?.reason || "") as string;
    const decidedBy = (body?.decidedBy || "admin@efactory.local") as string;

    if (!approvalId) throw new Error("approvalId is required");
    if (decision !== "approve" && decision !== "reject") throw new Error("decision must be approve|reject");

    const out = decideApproval({ tenantId, approvalId, decision, reason, decidedBy });
    return NextResponse.json({ ok: true, ...out }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "PATCH failed" }, { status: 500 });
  }
}