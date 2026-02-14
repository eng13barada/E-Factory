"use client";
import React, { useMemo, useState } from "react";
import EFAdminTabs from "../../_components/EFAdminTabs";
import EFProcessFrame from "../../_components/EFProcessFrame";

function isEmail(v:string){
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

export default function Users(){
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("admin");
  const [users, setUsers] = useState<{email:string; name:string; role:string}[]>([]);

  const emailOk = useMemo(()=> isEmail(email), [email]);
  const nameOk = useMemo(()=> name.trim().length>=2, [name]);

  function save(){
    if(!emailOk || !nameOk) return alert("Fix invalid fields first.");
    setUsers(u=>[...u, { email: email.trim(), name: name.trim(), role }]);
    setEmail(""); setName(""); setRole("admin");
  }

  return (
    <div className="ef-card ef-pad" style={{maxWidth:1200, margin:"0 auto"}}>
      <div className="ef-title">Users</div>
      <div className="ef-sub">Create the first admin user and validate boundaries. Later: real enforcement + audit.</div>

      <EFAdminTabs />

      <div className="ef-grid2" style={{marginTop:14}}>
        <div className="ef-card2 ef-pad">
          <b>Create User</b>

          <div className="ef-miniNote" style={{marginTop:10}}>Email</div>
          <input
            className={`ef-input ${emailOk ? "" : "ef-required"}`}
            placeholder="admin@factory.com"
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
          />
          <div className="ef-miniNote">Required Data type: Email  Example: admin@factory.com</div>
          {!emailOk && email.length>0 && <div className="ef-miniNote" style={{color:"rgba(239,68,68,.95)"}}>Invalid format</div>}

          <div className="ef-miniNote" style={{marginTop:10}}>Name</div>
          <input
            className={`ef-input ${nameOk ? "" : "ef-required"}`}
            placeholder="Admin User"
            value={name}
            onChange={(e)=>setName(e.target.value)}
          />
          <div className="ef-miniNote">Required Data type: English text</div>
          {!nameOk && name.length>0 && <div className="ef-miniNote" style={{color:"rgba(239,68,68,.95)"}}>Invalid format</div>}

          <div className="ef-miniNote" style={{marginTop:10}}>Role</div>
          <select className="ef-select" value={role} onChange={(e)=>setRole(e.target.value)}>
            <option value="admin">admin</option>
            <option value="ops">ops</option>
            <option value="client">client</option>
          </select>
          <div className="ef-miniNote">Required Data type: Select</div>

          <div className="ef-row" style={{marginTop:12, justifyContent:"flex-end"}}>
            <button className="ef-btn primary" onClick={save}>Save</button>
          </div>
        </div>

        <div className="ef-card2 ef-pad">
          <b>Current Users</b>
          <div className="ef-miniNote">{users.length ? "" : "No users"}</div>
          <div style={{marginTop:10, display:"flex", flexDirection:"column", gap:10}}>
            {users.map((u,i)=>(
              <div key={i} className="ef-card2" style={{padding:12}}>
                <b>{u.name}</b>
                <div className="ef-miniNote">{u.email}</div>
                <div className="ef-miniNote">Role: {u.role}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{marginTop:14}}>
        <EFProcessFrame from="Admin" to="Identity" output="Users + role assignment" note="Avoid shared accounts. Every action must be attributable for safe operations." />
      </div>
    </div>
  );
}