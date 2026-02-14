"use client";

import { useMemo, useState } from "react";
import EFModal from "../../_components/EFModal";
import EFIcon from "../../_components/EFIcon";
import { EFPill } from "../../_components/EFBadge";
import EFProcessFrame from "../../_components/EFProcessFrame";
import { exportJSON, loadPlan, savePlan, PlanTask } from "../../_components/efStore";

function move<T>(arr: T[], from: number, to: number) {
  const next = [...arr];
  const x = next.splice(from, 1)[0];
  next.splice(to, 0, x);
  return next;
}

export default function ClientPlanPage() {
  const [tasks, setTasks] = useState<PlanTask[]>(() => loadPlan());
  const [warnOpen, setWarnOpen] = useState(false);
  const [warnMsg, setWarnMsg] = useState("");

  const totalH = useMemo(() => tasks.reduce((s,t)=>s+t.durationH,0), [tasks]);

  function applyPostpone(idx: number, days: number) {
    const t = tasks[idx];
    const next = [...tasks];
    next[idx] = { ...t, postpones: t.postpones + 1, postponeDays: days };

    setTasks(next);
    savePlan(next);

    // Risk message
    const msg =
      `Postponed "${t.title}" by ${days} days.\n` +
      `Postpones count: ${next[idx].postpones}.\n\n` +
      `Risk hints:\n- Repeated postponement increases operational debt.\n- Dependencies may break the optimal sequence.\n- Consider mitigation or splitting outputs.`;
    setWarnMsg(msg);
    setWarnOpen(true);
  }

  function reorder(idx: number, dir: -1 | 1) {
    const to = idx + dir;
    if (to < 0 || to >= tasks.length) return;
    const next = move(tasks, idx, to);
    setTasks(next);
    savePlan(next);
  }

  function exportPlan() {
    exportJSON(`efactory_plan_${new Date().toISOString().slice(0,10)}.json`, {
      totalHours: totalH,
      tasks
    });
  }

  return (
    <div>
      <div className="ef-card" style={{padding:18}}>
        <div style={{display:"flex", justifyContent:"space-between", gap:12, flexWrap:"wrap", alignItems:"flex-start"}}>
          <div>
            <div className="ef-h1">Action Plan (interactive)</div>
            <div className="ef-sub" style={{marginTop:6}}>
              Edit sequencing, postpone with constraints, and export versions. Total: {totalH.toFixed(1)} hours.
            </div>
          </div>

          <div style={{display:"flex", gap:10, flexWrap:"wrap"}}>
            <EFPill dot="green" glow="green">Active</EFPill>
            <button className="ef-btn ef-btn-primary" onClick={exportPlan}>
              <EFIcon name="export" />
              Export
            </button>
          </div>
        </div>

        <div className="ef-card-inner" style={{padding:14, marginTop:14}}>
          <div className="ef-h2">Phases Story (prototype)</div>
          <div className="ef-sub" style={{marginTop:6}}>
            Each card shows description + required outputs. Reorder carefully; postpone requires a max window.
          </div>
        </div>

        <div style={{display:"grid", gap:12, marginTop:14}}>
          {tasks.map((t, idx) => (
            <div key={t.id} className="ef-card-inner" style={{padding:14}}>
              <div style={{display:"flex", justifyContent:"space-between", gap:12, flexWrap:"wrap", alignItems:"center"}}>
                <div style={{display:"flex", gap:10, alignItems:"center", flexWrap:"wrap"}}>
                  <div style={{fontWeight:850}}>{idx+1}. {t.title}</div>
                  <span className="ef-sub">Duration: {t.durationH}h  Priority: {t.priority}  Close in: {t.closeInDays}d  Reminder: {t.reminderH}h</span>
                </div>

                <div style={{display:"flex", gap:10, alignItems:"center", flexWrap:"wrap"}}>
                  <button className="ef-btn" onClick={()=>reorder(idx,-1)} disabled={idx===0}>Up</button>
                  <button className="ef-btn" onClick={()=>reorder(idx, 1)} disabled={idx===tasks.length-1}>Down</button>

                  <select
                    className="ef-select"
                    style={{minWidth:160}}
                    value={t.postponeDays ? `p${t.postponeDays}` : ""}
                    onChange={(e)=>{
                      const v = e.target.value;
                      if (!v) return;
                      const days = parseInt(v.replace("p",""), 10);
                      // constraint example: max 7 days
                      if (days > 7) {
                        setWarnMsg("Postpone limit exceeded. Max allowed: 7 days (prototype rule).");
                        setWarnOpen(true);
                        return;
                      }
                      applyPostpone(idx, days);
                    }}
                  >
                    <option value="">Postpone</option>
                    <option value="p1">Postpone 1 day</option>
                    <option value="p2">Postpone 2 days</option>
                    <option value="p3">Postpone 3 days</option>
                    <option value="p5">Postpone 5 days</option>
                    <option value="p7">Postpone 7 days (max)</option>
                  </select>

                  <span className="ef-pill ef-glow-gray">
                    <span className="ef-dot ef-dot-gray"></span>
                    Postpones: {t.postpones}
                  </span>
                </div>
              </div>

              <div className="ef-sub" style={{marginTop:10, color:"var(--ef-text-2)"}}>
                {t.desc}
              </div>

              <div className="ef-sub" style={{marginTop:10}}>
                <b>Required outputs:</b> {t.outputs.join("  ")}
              </div>
            </div>
          ))}
        </div>

        <EFProcessFrame
          from="Client"
          to="Plan Engine"
          output="Versioned plan + exportable outputs"
          note="A controlled plan prevents drift. If you postpone, do it with a max window and a mitigation path."
        />
      </div>

      <EFModal open={warnOpen} title="Postpone / Policy Notice" onClose={()=>setWarnOpen(false)}>
        <div className="ef-card-inner" style={{padding:14, whiteSpace:"pre-wrap", fontSize:12, color:"var(--ef-text-2)", lineHeight:1.7}}>
          {warnMsg}
        </div>
      </EFModal>
    </div>
  );
}
