"use client";
import React, { useMemo, useState } from "react";
import EFModal from "./EFModal";
import { Store } from "../_lib/store";

type Std = { id: string; name: string; scope: string; status: "mapped"|"planned" };

const CURRENT_MAPPINGS: Std[] = [
  { id:"ISO9001",  name:"ISO 9001",        scope:"Quality Management",                 status:"mapped" },
  { id:"ISO14001", name:"ISO 14001",       scope:"Environmental Management",           status:"mapped" },
  { id:"ISO45001", name:"ISO 45001",       scope:"OH&S / HSE Management",              status:"mapped" },
  { id:"ISO27001", name:"ISO/IEC 27001",   scope:"Information Security (ISMS)",        status:"mapped" },
  { id:"ISO31000", name:"ISO 31000",       scope:"Risk Management",                    status:"mapped" },
  { id:"ISO21502", name:"ISO 21502",       scope:"Project Management Guidance",        status:"mapped" },
  { id:"ISO15489", name:"ISO 15489",       scope:"Records / Document Management",      status:"mapped" },
  { id:"ISO37301", name:"ISO 37301",       scope:"Compliance Management",              status:"mapped" },
];

const POTENTIAL_ADDITIONS: Std[] = [
  { id:"ISO20000", name:"ISO/IEC 20000-1", scope:"IT Service Management",              status:"planned" },
  { id:"ISO55001", name:"ISO 55001",       scope:"Asset Management",                   status:"planned" },
  { id:"ISO22301", name:"ISO 22301",       scope:"Business Continuity",                status:"planned" },
  { id:"ISO37001", name:"ISO 37001",       scope:"Anti-Bribery Management",            status:"planned" },
];

export default function EFStandardsCard(){
  const [open, setOpen] = useState(false);
  const saved = (typeof window !== "undefined") ? Store.getStandardsProfile() : { selected: [] };
  const [selected, setSelected] = useState<string[]>(saved.selected || []);

  const all = useMemo(()=>[...CURRENT_MAPPINGS, ...POTENTIAL_ADDITIONS],[]);
  const mapped = useMemo(()=>CURRENT_MAPPINGS.length,[]);
  const planned = useMemo(()=>POTENTIAL_ADDITIONS.length,[]);

  function toggle(id: string){
    setSelected(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev, id]);
  }

  function save(){
    Store.setStandardsProfile({ selected });
    alert("Compliance profile saved (prototype).");
  }

  const coverageLabel = selected.length === 0 ? "Default mapping (broad)" : `${selected.length} selected`;

  return (
    <>
      <div className="ef-card ef-pad">
        <div style={{display:"flex", alignItems:"center", justifyContent:"space-between", gap:12}}>
          <div>
            <b style={{fontSize:16}}>Standards Compatibility</b>
            <div className="ef-miniNote">
              Prototype mapping  not a certification. Used to shape workflows, documentation, and gap reports.
            </div>
          </div>
          <button className="ef-btn blue" onClick={()=>setOpen(true)}>Expand</button>
        </div>

        <div className="ef-grid3" style={{marginTop:12}}>
          <div className="ef-card2 ef-pad">
            <div className="ef-miniNote">Current mappings</div>
            <b style={{fontSize:18}}>{mapped}</b>
          </div>
          <div className="ef-card2 ef-pad">
            <div className="ef-miniNote">Planned additions</div>
            <b style={{fontSize:18}}>{planned}</b>
          </div>
          <div className="ef-card2 ef-pad">
            <div className="ef-miniNote">Selected profile</div>
            <b style={{fontSize:14}}>{coverageLabel}</b>
          </div>
        </div>
      </div>

      <EFModal open={open} title="Standards Compatibility  Profiles (prototype)" onClose={()=>setOpen(false)}>
        <div className="ef-card ef-pad">
          <b>How it works</b>
          <div className="ef-miniNote">
            Selecting standards will change: workflows, required fields, document templates, and approvals routing.
            Later: changing profile requires account owner approval + generates a gap plan.
          </div>
        </div>

        <div className="ef-sep"></div>

        <div className="ef-grid2">
          <div className="ef-card ef-pad">
            <b>Current mappings (available now)</b>
            <div className="ef-miniNote">Turn ON any standard to enforce its checklist later.</div>

            <table className="ef-table" style={{marginTop:12}}>
              <thead>
                <tr><th>Pick</th><th>Standard</th><th>Scope</th><th>Status</th></tr>
              </thead>
              <tbody>
                {CURRENT_MAPPINGS.map(s=>(
                  <tr key={s.id}>
                    <td>
                      <input type="checkbox" checked={selected.includes(s.id)} onChange={()=>toggle(s.id)} />
                    </td>
                    <td><b>{s.name}</b></td>
                    <td className="muted">{s.scope}</td>
                    <td><span className="ef-badge ok">Mapped</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ef-card ef-pad">
            <b>Potential additions (future)</b>
            <div className="ef-miniNote">These expand E-Factory into a full operating system.</div>

            <table className="ef-table" style={{marginTop:12}}>
              <thead>
                <tr><th>Pick</th><th>Standard</th><th>Scope</th><th>Status</th></tr>
              </thead>
              <tbody>
                {POTENTIAL_ADDITIONS.map(s=>(
                  <tr key={s.id}>
                    <td>
                      <input type="checkbox" checked={selected.includes(s.id)} onChange={()=>toggle(s.id)} />
                    </td>
                    <td><b>{s.name}</b></td>
                    <td className="muted">{s.scope}</td>
                    <td><span className="ef-badge warn">Planned</span></td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="ef-sep"></div>
            <b>Policy note</b>
            <div className="ef-miniNote">
              When profile changes, E-Factory will generate a gap report (missing inputs) and a motivational plan to close them.
            </div>
          </div>
        </div>

        <div className="ef-sep"></div>

        <div className="ef-row" style={{justifyContent:"flex-end"}}>
          <button className="ef-btn" onClick={()=>{ setSelected([]); }}>Reset</button>
          <button className="ef-btn primary" onClick={save}>Save Profile</button>
        </div>
      </EFModal>
    </>
  );
}