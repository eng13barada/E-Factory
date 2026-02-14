"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import EFIcon from "./EFIcons";
import EFDropMeta from "./EFDropMeta";
import { EFChip } from "./EFChips";
import { EF_STANDARDS } from "../_lib/standards";
import { createTenant } from "../_lib/tenantsStore";
import { printHtml } from "./EFPrint";

type Step = 1|2|3|4|5;

const INDUSTRIES = [
  { id:"stone", label:"Stone / Factory", note:"RiyadhStone-like operations." },
  { id:"landscaping", label:"Landscaping", note:"Hardscape/softscape + irrigation signals." },
  { id:"lighting_irrigation", label:"Lighting & Irrigation", note:"Field deployments + QA + maintenance cycles." },
  { id:"generic", label:"Generic", note:"General-purpose operations." },
] as const;

const TEMPLATES = [
  { id:"templateA", label:"Template A  Executive Glass", note:"Best for evidence-first factories." },
  { id:"templateB", label:"Template B  Field Ops", note:"Best for landscaping & distributed crews." },
  { id:"templateC", label:"Template C  Technical Control", note:"Best for engineering-heavy workflows." },
] as const;

export default function EFOnboardingWizard(){
  const [step, setStep] = useState<Step>(1);

  // Phase 1
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState<"stone"|"landscaping"|"lighting_irrigation"|"generic">("stone");
  const [template, setTemplate] = useState<"templateA"|"templateB"|"templateC">("templateA");

  // Phase 2
  const [selected, setSelected] = useState<string[]>([
    "ISO 9001","ISO 45001","ISO 14001","ISO 27001","ISO 31000"
  ]);

  // Phase 3 (Master sources pack)
  const [about, setAbout] = useState<{kind:"file"|"link"|"note"; label:string; fileName?:string; fileType?:string; url?:string}[]>([]);
  const [future, setFuture] = useState<{kind:"file"|"link"|"note"; label:string; fileName?:string; fileType?:string; url?:string}[]>([]);
  const [linkTmp, setLinkTmp] = useState("");
  const [linkLane, setLinkLane] = useState<"about"|"future">("about");

  // Phase 4 (Primary owner)
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");

  const progress = useMemo(()=>{
    const pct = step===1?18 : step===2?36 : step===3?62 : step===4?82 : 100;
    return pct;
  },[step]);

  const mappedNow = EF_STANDARDS.filter(s=>s.status==="mapped_now");
  const addable = EF_STANDARDS.filter(s=>s.status==="addable");

  function toggleStandard(id: string){
    setSelected(prev => prev.includes(id) ? prev.filter(x=>x!==id) : [...prev, id]);
  }

  function addLink(){
    const url = linkTmp.trim();
    if (!url) return;
    const item = { kind:"link" as const, label:url, url };
    if (linkLane==="about") setAbout(p=>[item, ...p]);
    else setFuture(p=>[item, ...p]);
    setLinkTmp("");
  }

  function addFileMeta(lane:"about"|"future", meta:{fileName:string; fileType:string}){
    const item = { kind:"file" as const, label: meta.fileName, fileName: meta.fileName, fileType: meta.fileType };
    if (lane==="about") setAbout(p=>[item, ...p]);
    else setFuture(p=>[item, ...p]);
  }

  function exportPrepDoc(){
    const safeName = name.trim() || "New Client";
    const html = `
      <h1>E-Factory Onboarding  Prep Document</h1>
      <div class="muted">Client: <b>${safeName}</b>  Industry: <b>${industry}</b>  Template: <b>${template}</b></div>

      <div class="box">
        <b>Master Sources Pack (What you upload)</b>
        <div class="muted">Raw references used to infer identity & operations (prototype).</div>
        <ul>
          <li>About (Who we are): ${about.length} items</li>
          <li>Future (Who we will be): ${future.length} items</li>
        </ul>
      </div>

      <div class="box">
        <b>Auto-Generated Client Profile (What system generates)</b>
        <div class="muted">Created after completing the Tour. Regenerates when sources/standards change (prototype).</div>
      </div>

      <div class="box">
        <b>Selected Standards</b>
        <div class="muted">Affects procedures, outputs, evidence depth (prototype policy layer).</div>
        <ul>${selected.map(s=>`<li>${s}</li>`).join("")}</ul>
      </div>

      <div class="box">
        <b>Owner / Primary Account</b>
        <ul>
          <li>Name: ${ownerName || ""}</li>
          <li>Email: ${ownerEmail || ""}</li>
        </ul>
      </div>
      <div class="muted">Prototype: PDF generation = browser print. Later: server-side PDF templates + evidence packs.</div>
    `;
    printHtml("E-Factory Onboarding Prep", html);
  }

  function finish(){
    const n = name.trim();
    if (!n) { alert("Client name is required."); return; }

    const tenantId = createTenant({
      name: n,
      industry,
      template,
      standards: selected,
      masterSources: {
        about: about.map(a=>({
          kind: a.kind,
          label: a.label,
          url: a.url,
          fileName: a.fileName,
          fileType: a.fileType
        })),
        future: future.map(a=>({
          kind: a.kind,
          label: a.label,
          url: a.url,
          fileName: a.fileName,
          fileType: a.fileType
        })),
        notes: "Created via Onboarding Tour (prototype)."
      },
      ownerName,
      ownerEmail
    });

    alert("Tenant created: " + tenantId);
    window.location.href = "/efactory/admin";
  }

  return (
    <div className="ef-home">
      <div className="ef-glass ef-pad">
        <div className="ef-row ef-between ef-center">
          <div>
            <div className="ef-title-lg">New Client Onboarding Tour</div>
            <div className="ef-muted">Phased setup that builds a single source-of-truth client profile (no assumptions drifting).</div>
          </div>
          <div className="ef-row ef-gap">
            <button className="ef-btn" onClick={exportPrepDoc} title="Prototype PDF via print">
              <span className="ef-btn-ico"><EFIcon name="doc" size={16} /></span>
              Export Prep PDF
            </button>
            <Link className="ef-btn" href="/efactory/hub">
              <span className="ef-btn-ico"><EFIcon name="link" size={16} /></span>
              Hub
            </Link>
          </div>
        </div>

        <div className="ef-divider" />

        <div className="ef-progress">
          <div className="ef-progressbar" style={{width: progress + "%"}} />
        </div>

        <div className="ef-steps ef-mt">
          <button className={"ef-step " + (step===1?"is-on":"")} onClick={()=>setStep(1)}>Phase 1  Core</button>
          <button className={"ef-step " + (step===2?"is-on":"")} onClick={()=>setStep(2)}>Phase 2  Standards</button>
          <button className={"ef-step " + (step===3?"is-on":"")} onClick={()=>setStep(3)}>Phase 3  Master Sources</button>
          <button className={"ef-step " + (step===4?"is-on":"")} onClick={()=>setStep(4)}>Phase 4  Primary Account</button>
          <button className={"ef-step " + (step===5?"is-on":"")} onClick={()=>setStep(5)}>Phase 5  Review</button>
        </div>
      </div>

      {step===1 && (
        <div className="ef-glass ef-pad">
          <div className="ef-title-sm">Phase 1  Core Identity</div>
          <div className="ef-muted">Required. Defines the client root context.</div>

          <div className="ef-formgrid ef-mt">
            <div>
              <label className="ef-label">Client / Brand Name <span className="ef-muted">(Required)</span></label>
              <input className="ef-input" value={name} onChange={(e)=>setName(e.target.value)} placeholder="e.g. RiyadhStone / Nabatat / LuxIrrigation" />
              <div className="ef-hint">Why: This becomes the root key for all evidence, approvals, and audit trails.</div>
            </div>

            <div>
              <label className="ef-label">Industry Template</label>
              <select className="ef-input" value={industry} onChange={(e)=>setIndustry(e.target.value as any)}>
                {INDUSTRIES.map(x=> <option key={x.id} value={x.id}>{x.label}</option>)}
              </select>
              <div className="ef-hint">Why: It sets default metrics, dashboards, and terminology (prototype).</div>
            </div>

            <div>
              <label className="ef-label">UI Template (3 options)</label>
              <select className="ef-input" value={template} onChange={(e)=>setTemplate(e.target.value as any)}>
                {TEMPLATES.map(x=> <option key={x.id} value={x.id}>{x.label}</option>)}
              </select>
              <div className="ef-hint">Why: Creates a consistent look & hierarchy across pages (prototype).</div>
            </div>
          </div>

          <div className="ef-row ef-between ef-center ef-mt">
            <div className="ef-muted">Next: choose compliance standards that shape outputs and evidence depth.</div>
            <button className="ef-btn ef-btn-primary" onClick={()=>setStep(2)}>Continue</button>
          </div>
        </div>
      )}

      {step===2 && (
        <div className="ef-glass ef-pad">
          <div className="ef-title-sm">Phase 2  Standards & Frameworks</div>
          <div className="ef-muted">
            Select standards to bias procedures/outputs. Prototype mapping now, deeper enforcement later via policy engine.
          </div>

          <div className="ef-subgrid ef-mt">
            <div className="ef-glass ef-pad">
              <div className="ef-title-sm">Mapped Now (Prototype)</div>
              <div className="ef-muted">Already reflected in Requests/Approvals/Docs/Tasks/KPI behavior.</div>

              <div className="ef-chipgrid ef-mt">
                {mappedNow.map(s => (
                  <EFChip key={s.id} on={selected.includes(s.id)} label={s.label} note={s.note} onClick={()=>toggleStandard(s.id)} />
                ))}
              </div>
            </div>

            <div className="ef-glass ef-pad">
              <div className="ef-title-sm">Addable Later</div>
              <div className="ef-muted">Can be added with deeper checklists, sensors, and evidence packs.</div>

              <div className="ef-chipgrid ef-mt">
                {addable.map(s => (
                  <EFChip key={s.id} on={selected.includes(s.id)} label={s.label} note={s.note} onClick={()=>toggleStandard(s.id)} />
                ))}
              </div>
            </div>
          </div>

          <div className="ef-divider" />

          <div className="ef-hint">
            <b>Behavior:</b> changing standards later will produce a gap report (planned) describing missing inputs/evidence vs the new standard set. Requires primary account approval (planned).
          </div>

          <div className="ef-row ef-between ef-center ef-mt">
            <button className="ef-btn" onClick={()=>setStep(1)}>Back</button>
            <button className="ef-btn ef-btn-primary" onClick={()=>setStep(3)}>Continue</button>
          </div>
        </div>
      )}

      {step===3 && (
        <div className="ef-glass ef-pad">
          <div className="ef-title-sm">Phase 3  Master Sources Pack</div>
          <div className="ef-muted">
            Upload raw sources (PDF/images/links). The system will generate an Auto Profile after Tour completion.
          </div>

          <div className="ef-subgrid ef-mt">
            <div className="ef-glass ef-pad">
              <div className="ef-title-sm">Who we are (About)</div>
              <div className="ef-muted">Company profile, past works, brand guidelines, catalogs</div>

              <EFDropMeta label="Add file reference (About)" onAddFileMeta={(m)=>addFileMeta("about", m)} />

              <div className="ef-row ef-gap ef-mt">
                <select className="ef-input" value={linkLane} onChange={(e)=>setLinkLane(e.target.value as any)} style={{maxWidth:180}}>
                  <option value="about">About</option>
                  <option value="future">Future</option>
                </select>
                <input className="ef-input" value={linkTmp} onChange={(e)=>setLinkTmp(e.target.value)} placeholder="Paste a link and add" />
                <button className="ef-btn ef-btn-primary" onClick={addLink}>Add Link</button>
              </div>

              <div className="ef-list ef-mt">
                {about.slice(0,8).map((x,i)=>(
                  <div key={i} className="ef-listitem">
                    <span className="ef-badge ef-badge-blue">{x.kind}</span>
                    <span className="ef-muted">{x.label}</span>
                  </div>
                ))}
                {!about.length && <div className="ef-muted ef-mt-sm">No about sources yet.</div>}
              </div>
            </div>

            <div className="ef-glass ef-pad">
              <div className="ef-title-sm">Who we will be (Future)</div>
              <div className="ef-muted">Moodboards, references, target quality bar, future identity</div>

              <EFDropMeta label="Add file reference (Future)" onAddFileMeta={(m)=>addFileMeta("future", m)} />

              <div className="ef-list ef-mt">
                {future.slice(0,8).map((x,i)=>(
                  <div key={i} className="ef-listitem">
                    <span className="ef-badge ef-badge-amber">{x.kind}</span>
                    <span className="ef-muted">{x.label}</span>
                  </div>
                ))}
                {!future.length && <div className="ef-muted ef-mt-sm">No future sources yet.</div>}
              </div>
            </div>
          </div>

          <div className="ef-divider" />

          <div className="ef-hint">
            <b>فرق مهم:</b>  
            <b>Master Sources Pack</b> = مراجعك الخام.  
            <b>Auto-Generated Profile</b> = ملف يبنيه النظام بعد إكمال الـ Tour (ويعاد توليده عند تحديث المصادر/المعايير).
          </div>

          <div className="ef-row ef-between ef-center ef-mt">
            <button className="ef-btn" onClick={()=>setStep(2)}>Back</button>
            <button className="ef-btn ef-btn-primary" onClick={()=>setStep(4)}>Continue</button>
          </div>
        </div>
      )}

      {step===4 && (
        <div className="ef-glass ef-pad">
          <div className="ef-title-sm">Phase 4  Primary Account</div>
          <div className="ef-muted">The only authority allowed to lock/unlock core assumptions (planned governance).</div>

          <div className="ef-formgrid ef-mt">
            <div>
              <label className="ef-label">Owner Name</label>
              <input className="ef-input" value={ownerName} onChange={(e)=>setOwnerName(e.target.value)} placeholder="e.g. Mohammad Almousa" />
              <div className="ef-hint">Why: approvals & standard changes will require primary owner confirmation (planned).</div>
            </div>
            <div>
              <label className="ef-label">Owner Email</label>
              <input className="ef-input" value={ownerEmail} onChange={(e)=>setOwnerEmail(e.target.value)} placeholder="e.g. owner@company.com" />
              <div className="ef-hint">Why: audit trail identity anchor (prototype).</div>
            </div>
          </div>

          <div className="ef-row ef-between ef-center ef-mt">
            <button className="ef-btn" onClick={()=>setStep(3)}>Back</button>
            <button className="ef-btn ef-btn-primary" onClick={()=>setStep(5)}>Continue</button>
          </div>
        </div>
      )}

      {step===5 && (
        <div className="ef-glass ef-pad">
          <div className="ef-title-sm">Phase 5  Review & Create</div>
          <div className="ef-muted">Creates tenant + generates Auto Profile (prototype) + sets as active tenant.</div>

          <div className="ef-review ef-mt">
            <div className="ef-reviewbox">
              <div className="ef-title-sm">Core</div>
              <div className="ef-muted"><b>Name:</b> {name || ""}</div>
              <div className="ef-muted"><b>Industry:</b> {industry}</div>
              <div className="ef-muted"><b>Template:</b> {template}</div>
            </div>

            <div className="ef-reviewbox">
              <div className="ef-title-sm">Sources</div>
              <div className="ef-muted"><b>About:</b> {about.length}</div>
              <div className="ef-muted"><b>Future:</b> {future.length}</div>
              <div className="ef-hint">This affects identity hints + recommended actions (proto).</div>
            </div>

            <div className="ef-reviewbox">
              <div className="ef-title-sm">Standards</div>
              <div className="ef-muted">{selected.length} selected</div>
              <div className="ef-muted">{selected.slice(0,6).join("  ")}{selected.length>6?"  ":""}</div>
            </div>

            <div className="ef-reviewbox">
              <div className="ef-title-sm">Primary Account</div>
              <div className="ef-muted"><b>Owner:</b> {ownerName || ""}</div>
              <div className="ef-muted"><b>Email:</b> {ownerEmail || ""}</div>
            </div>
          </div>

          <div className="ef-divider" />

          <div className="ef-row ef-between ef-center">
            <button className="ef-btn" onClick={()=>setStep(4)}>Back</button>
            <div className="ef-row ef-gap">
              <button className="ef-btn" onClick={exportPrepDoc}>
                <span className="ef-btn-ico"><EFIcon name="doc" size={16} /></span>
                Export Prep PDF
              </button>
              <button className="ef-btn ef-btn-primary" onClick={finish}>
                <span className="ef-btn-ico"><EFIcon name="approve" size={16} /></span>
                Create Tenant
              </button>
            </div>
          </div>

          <div className="ef-hint ef-mt">
            After creation, go to <b>Admin/Client/Hub/Departments</b> and operate with shared entities.  
            Next (planned): policy engine enforces standards + gap report when standards change.
          </div>
        </div>
      )}
    </div>
  );
}