"use client";

import React, { useEffect, useMemo, useState } from "react";

type KPI = {
  totalRequests: number;
  openRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  pendingApprovals: number;
  docsIssued: number;
  tasksOpen: number;
  tasksClosed: number;
};

type Item = {
  approval: any;
  request?: any;
  task?: any;
  doc?: any;
};

function pill(status: string) {
  if (status === "approved") return "ef-pill ef-green";
  if (status === "rejected") return "ef-pill ef-red";
  if (status === "pending") return "ef-pill ef-amber";
  return "ef-pill";
}

export default function AdminInboxPage() {
  const tenantId = "riyadhstone";

  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<Item[]>([]);
  const [kpi, setKpi] = useState<KPI | null>(null);
  const [err, setErr] = useState("");

  const [decisioning, setDecisioning] = useState<{ approvalId: string; decision: "approve" | "reject" } | null>(null);
  const [reason, setReason] = useState("");

  async function load() {
    setLoading(true);
    setErr("");
    try {
      const res = await fetch(`/api/efactory/workflow?mode=admin&tenant=${encodeURIComponent(tenantId)}&status=any`, { cache: "no-store" });
      const j = await res.json();
      if (!j?.ok) throw new Error(j?.error || "load failed");
      setItems(j.items || []);
      setKpi(j.kpi || null);
    } catch (e: any) {
      setErr(e?.message || "load error");
    } finally {
      setLoading(false);
    }
  }

  async function submitDecision() {
    if (!decisioning) return;
    setLoading(true);
    setErr("");
    try {
      const res = await fetch(`/api/efactory/workflow`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId,
          approvalId: decisioning.approvalId,
          decision: decisioning.decision,
          reason: reason.trim(),
          decidedBy: "admin@efactory.local",
        }),
      });
      const j = await res.json();
      if (!j?.ok) throw new Error(j?.error || "decision failed");
      setDecisioning(null);
      setReason("");
      await load();
    } catch (e: any) {
      setErr(e?.message || "decision error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const pending = useMemo(() => items.filter(i => i.approval?.status === "pending"), [items]);

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="ef-glass ef-card p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-sm opacity-70">Admin</div>
            <div className="text-2xl font-semibold">Approvals Inbox</div>
            <div className="mt-1 text-xs opacity-70">
              One approval decision triggers: Request status  (Doc issued + Task closed) or (Rejected).
            </div>
          </div>
          <a className="ef-pill ef-clickable" href="/efactory/admin" title="Back to Admin">
            Admin Home
          </a>
        </div>

        {kpi && (
          <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2">
            <div className="ef-glass p-2 rounded-xl">
              <div className="text-xs opacity-70">Pending Approvals</div>
              <div className="text-xl font-semibold">{kpi.pendingApprovals}</div>
            </div>
            <div className="ef-glass p-2 rounded-xl">
              <div className="text-xs opacity-70">Docs Issued</div>
              <div className="text-xl font-semibold">{kpi.docsIssued}</div>
            </div>
            <div className="ef-glass p-2 rounded-xl">
              <div className="text-xs opacity-70">Tasks Open</div>
              <div className="text-xl font-semibold">{kpi.tasksOpen}</div>
            </div>
            <div className="ef-glass p-2 rounded-xl">
              <div className="text-xs opacity-70">Approved Requests</div>
              <div className="text-xl font-semibold">{kpi.approvedRequests}</div>
            </div>
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div className="ef-glass p-3 rounded-2xl">
            <div className="text-sm font-semibold">Pending</div>
            <div className="mt-2 space-y-2 max-h-[420px] overflow-auto pr-1">
              {pending.map((it) => {
                const a = it.approval;
                const r = it.request;
                return (
                  <div key={a.id} className="ef-glass rounded-2xl p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold">{r?.title || "Unknown Request"}</div>
                        <div className="text-xs opacity-70 mt-0.5">
                          Dept: <span className="font-medium">{r?.deptId || ""}</span>  Priority:{" "}
                          <span className="font-medium">{r?.priority || ""}</span>
                        </div>
                      </div>
                      <span className={pill(a.status)}>{a.status}</span>
                    </div>

                    {r?.body ? <div className="mt-2 text-sm opacity-80">{r.body}</div> : null}

                    <div className="mt-3 flex items-center justify-end gap-2">
                      <button
                        className="ef-pill ef-clickable"
                        onClick={() => { setDecisioning({ approvalId: a.id, decision: "reject" }); setReason(""); }}
                      >
                        Reject
                      </button>
                      <button
                        className="ef-pill ef-clickable"
                        onClick={() => { setDecisioning({ approvalId: a.id, decision: "approve" }); setReason(""); }}
                      >
                        Approve  Issue Doc
                      </button>
                    </div>
                  </div>
                );
              })}

              {!pending.length && (
                <div className="text-sm opacity-70">No pending approvals.</div>
              )}
            </div>
          </div>

          <div className="ef-glass p-3 rounded-2xl">
            <div className="text-sm font-semibold">Recent Decisions</div>
            <div className="mt-2 space-y-2 max-h-[420px] overflow-auto pr-1">
              {items
                .filter(i => i.approval?.status !== "pending")
                .slice(0, 12)
                .map((it) => {
                  const a = it.approval;
                  const r = it.request;
                  const d = it.doc;
                  return (
                    <div key={a.id} className="ef-glass rounded-2xl p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-semibold">{r?.title || "Unknown Request"}</div>
                          <div className="text-xs opacity-70 mt-0.5">
                            {a.decidedAt ? new Date(a.decidedAt).toLocaleString() : ""} {" "}
                            {a.decidedBy || ""}
                          </div>
                        </div>
                        <span className={pill(a.status)}>{a.status}</span>
                      </div>
                      {a.reason ? <div className="mt-2 text-sm opacity-80">Reason: {a.reason}</div> : null}
                      {d ? (
                        <div className="mt-2 text-xs opacity-80">
                          Doc:{" "}
                          <a className="underline" href={d.url}>
                            {d.title}
                          </a>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {err ? <div className="mt-3 text-xs text-red-400">{err}</div> : null}
        {loading ? <div className="mt-2 text-xs opacity-60">Loading</div> : null}
      </div>

      {/* Decision modal */}
      {decisioning ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDecisioning(null)} />
          <div className="relative ef-glass ef-card p-4 w-full max-w-xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-sm opacity-70">Decision</div>
                <div className="text-xl font-semibold">
                  {decisioning.decision === "approve" ? "Approve" : "Reject"}
                </div>
                <div className="text-xs opacity-70 mt-1">
                  Approve issues a Doc + closes Task. Reject closes the Request without Doc.
                </div>
              </div>
              <button className="ef-pill ef-clickable" onClick={() => setDecisioning(null)} title="Close">
                
              </button>
            </div>

            <textarea
              className="ef-input w-full mt-3 min-h-[90px]"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Optional: reason / note (recommended for traceability)"
              style={{ caretColor: "currentColor" }}
            />

            <div className="mt-3 flex items-center justify-end gap-2">
              <button className="ef-pill ef-clickable" onClick={() => setDecisioning(null)}>
                Cancel
              </button>
              <button className="ef-pill ef-clickable" onClick={submitDecision} disabled={loading}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}