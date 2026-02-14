"use client";

import React, { useEffect, useMemo, useState } from "react";

type Priority = "low" | "med" | "high";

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
  request: any;
  approval?: any;
  task?: any;
  doc?: any;
};

type Props = {
  tenantId?: string;
  factoryId?: string;
  deptId: string;
  compact?: boolean;
};

function pill(status: string) {
  if (status === "approved") return "ef-pill ef-green";
  if (status === "rejected") return "ef-pill ef-red";
  if (status === "submitted" || status === "pending") return "ef-pill ef-amber";
  return "ef-pill";
}

export default function EFWorkflowPanel(props: Props) {
  const tenantId = props.tenantId || "riyadhstone";
  const factoryId = props.factoryId || "main";
  const deptId = props.deptId;

  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<Item[]>([]);
  const [kpi, setKpi] = useState<KPI | null>(null);
  const [err, setErr] = useState<string>("");

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [priority, setPriority] = useState<Priority>("med");

  async function load() {
    setLoading(true);
    setErr("");
    try {
      const res = await fetch(
        `/api/efactory/workflow?mode=dept&tenant=${encodeURIComponent(tenantId)}&dept=${encodeURIComponent(deptId)}&status=any`,
        { cache: "no-store" }
      );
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

  async function submit() {
    if (!title.trim()) return;
    setLoading(true);
    setErr("");
    try {
      const res = await fetch(`/api/efactory/workflow`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId,
          factoryId,
          deptId,
          title: title.trim(),
          body: body.trim(),
          priority,
        }),
      });
      const j = await res.json();
      if (!j?.ok) throw new Error(j?.error || "submit failed");
      setTitle("");
      setBody("");
      setPriority("med");
      await load();
    } catch (e: any) {
      setErr(e?.message || "submit error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, deptId]);

  const chain = useMemo(
    () => ["Requests", "Approvals", "Docs", "Tasks", "KPI"].join("    "),
    []
  );

  return (
    <div className="ef-glass ef-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm opacity-70">Workflow Chain</div>
          <div className="text-lg font-semibold">{chain}</div>
          <div className="mt-1 text-xs opacity-70">
            Dept: <span className="font-medium">{deptId}</span>  Tenant:{" "}
            <span className="font-medium">{tenantId}</span>
          </div>
        </div>
        <a className="ef-pill ef-clickable" href="/efactory/admin/inbox" title="Admin approvals inbox">
          Admin Inbox
        </a>
      </div>

      {kpi && (
        <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2">
          <div className="ef-glass p-2 rounded-xl">
            <div className="text-xs opacity-70">Open Requests</div>
            <div className="text-xl font-semibold">{kpi.openRequests}</div>
          </div>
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
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="ef-glass p-3 rounded-2xl">
          <div className="text-sm font-semibold">Create Request</div>
          <div className="mt-2">
            <input
              className="ef-input w-full"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Request title (required)"
              style={{ caretColor: "currentColor" }}
            />
            <textarea
              className="ef-input w-full mt-2 min-h-[88px]"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Short context / acceptance / why"
              style={{ caretColor: "currentColor" }}
            />
            <div className="mt-2 flex items-center justify-between gap-2">
              <select
                className="ef-input"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
              >
                <option value="low">Low</option>
                <option value="med">Medium</option>
                <option value="high">High</option>
              </select>
              <button className="ef-pill ef-clickable" onClick={submit} disabled={loading || !title.trim()}>
                Submit  Approval
              </button>
            </div>
            <div className="mt-2 text-xs opacity-70">
              Submit creates: Approval (pending) + Task (open). Approve issues Doc + closes Task.
            </div>
          </div>
        </div>

        <div className="ef-glass p-3 rounded-2xl">
          <div className="text-sm font-semibold">Latest Requests</div>
          <div className="mt-2 space-y-2 max-h-[280px] overflow-auto pr-1">
            {items.map((it) => {
              const r = it.request;
              const a = it.approval;
              const t = it.task;
              const d = it.doc;

              return (
                <div key={r.id} className="ef-glass rounded-2xl p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold">{r.title}</div>
                      <div className="text-xs opacity-70 mt-0.5">
                        {new Date(r.createdAt).toLocaleString()}  Priority:{" "}
                        <span className="font-medium">{r.priority}</span>
                      </div>
                    </div>
                    <span className={pill(r.status)}>{r.status}</span>
                  </div>

                  {r.body ? <div className="mt-2 text-sm opacity-80">{r.body}</div> : null}

                  <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                    <div className="ef-glass rounded-xl p-2">
                      <div className="opacity-70">Approval</div>
                      <div className="font-medium">{a?.status || ""}</div>
                    </div>
                    <div className="ef-glass rounded-xl p-2">
                      <div className="opacity-70">Task</div>
                      <div className="font-medium">{t?.status || ""}</div>
                    </div>
                    <div className="ef-glass rounded-xl p-2">
                      <div className="opacity-70">Doc</div>
                      {d ? (
                        <a className="font-medium underline" href={d.url}>
                          Issued
                        </a>
                      ) : (
                        <div className="font-medium"></div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {!items.length && (
              <div className="text-sm opacity-70">No requests yet for this department.</div>
            )}
          </div>

          {err ? <div className="mt-2 text-xs text-red-400">{err}</div> : null}
          {loading ? <div className="mt-2 text-xs opacity-60">Loading</div> : null}
        </div>
      </div>
    </div>
  );
}