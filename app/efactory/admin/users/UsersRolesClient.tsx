"use client";

import { useEffect, useMemo, useState } from "react";

type ApiResp<T> = { ok: boolean; data?: T; error?: string };

type Role = {
  id: string;
  name: string;
  permissions: string[];
  status: "active" | "inactive";
};

type User = {
  id: string;
  username: string;
  displayName: string;
  email?: string;
  roles: string[];
  status: "active" | "inactive";
  pinHash?: string;
};

async function apiGet<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  const json = (await res.json()) as ApiResp<T>;
  if (!json.ok) throw new Error(json.error || "Request failed");
  return json.data as T;
}

async function apiSend<T>(url: string, method: "POST" | "PUT", body: any): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = (await res.json()) as ApiResp<T>;
  if (!json.ok) throw new Error(json.error || "Request failed");
  return json.data as T;
}

async function apiDelete<T>(url: string): Promise<T> {
  const res = await fetch(url, { method: "DELETE" });
  const json = (await res.json()) as ApiResp<T>;
  if (!json.ok) throw new Error(json.error || "Request failed");
  return json.data as T;
}

function uniq(arr: string[]) {
  return Array.from(new Set(arr.map(s => s.trim()).filter(Boolean)));
}

export default function UsersRolesClient() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // Role form
  const [rId, setRId] = useState("admin");
  const [rName, setRName] = useState("Administrator");
  const [rStatus, setRStatus] = useState<"active" | "inactive">("active");
  const [rPerms, setRPerms] = useState("users:read, users:write, roles:read, roles:write");

  // User form
  const [uUsername, setUUsername] = useState("mohammad");
  const [uDisplay, setUDisplay] = useState("Mohammad Almousa");
  const [uEmail, setUEmail] = useState("");
  const [uStatus, setUStatus] = useState<"active" | "inactive">("active");
  const [uPin, setUPin] = useState("");
  const [uRoleIds, setURoleIds] = useState<string[]>(["admin"]);

  const roleMap = useMemo(() => new Map(roles.map(r => [r.id, r])), [roles]);

  async function refreshAll() {
    const [r, u] = await Promise.all([
      apiGet<Role[]>("/api/efactory/roles"),
      apiGet<User[]>("/api/efactory/users"),
    ]);
    setRoles(r);
    setUsers(u);
  }

  useEffect(() => {
    (async () => {
      try {
        setBusy(true);
        await refreshAll();
      } catch (e: any) {
        setMsg({ kind: "err", text: e?.message ?? "Failed to load Users/Roles" });
      } finally {
        setBusy(false);
      }
    })();
  }, []);

  async function saveRole() {
    try {
      setBusy(true);
      setMsg(null);
      await apiSend<Role>("/api/efactory/roles", "POST", {
        id: rId,
        name: rName,
        status: rStatus,
        permissions: uniq(rPerms.split(",").map(s => s.trim())),
      });
      await refreshAll();
      setMsg({ kind: "ok", text: "Role saved." });
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Failed to save role" });
    } finally {
      setBusy(false);
    }
  }

  async function editRole(role: Role) {
    const name = prompt("Role Name:", role.name);
    if (name === null) return;
    const perms = prompt("Permissions (comma-separated):", role.permissions.join(", "));
    if (perms === null) return;
    const status = prompt('Status ("active" or "inactive"):', role.status) as any;

    try {
      setBusy(true);
      setMsg(null);
      await apiSend<Role>("/api/efactory/roles", "PUT", {
        id: role.id,
        name: name.trim(),
        status: status === "inactive" ? "inactive" : "active",
        permissions: uniq(perms.split(",").map(s => s.trim())),
      });
      await refreshAll();
      setMsg({ kind: "ok", text: "Role updated." });
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Failed to update role" });
    } finally {
      setBusy(false);
    }
  }

  async function deleteRoleOnly(id: string) {
    const yes = confirm(`Delete role "${id}"? (Users will keep their roles list unless you choose cascade)`);
    if (!yes) return;
    try {
      setBusy(true);
      setMsg(null);
      await apiDelete(`/api/efactory/roles?id=${encodeURIComponent(id)}&cascade=0`);
      await refreshAll();
      setMsg({ kind: "ok", text: "Role deleted." });
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Failed to delete role" });
    } finally {
      setBusy(false);
    }
  }

  async function deleteRoleCascade(id: string) {
    const yes = confirm(`Delete role "${id}" AND remove it from all users?`);
    if (!yes) return;
    try {
      setBusy(true);
      setMsg(null);
      await apiDelete(`/api/efactory/roles?id=${encodeURIComponent(id)}&cascade=1`);
      await refreshAll();
      setMsg({ kind: "ok", text: "Role deleted (cascade applied)." });
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Failed to delete role (cascade)" });
    } finally {
      setBusy(false);
    }
  }

  async function saveUser() {
    try {
      setBusy(true);
      setMsg(null);
      await apiSend<User>("/api/efactory/users", "POST", {
        username: uUsername,
        displayName: uDisplay,
        email: uEmail || undefined,
        status: uStatus,
        roles: uRoleIds,
        pin: uPin || undefined, // if empty => no change for existing user
      });
      setUPin("");
      await refreshAll();
      setMsg({ kind: "ok", text: "User saved." });
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Failed to save user" });
    } finally {
      setBusy(false);
    }
  }

  async function editUser(user: User) {
    const displayName = prompt("Display Name:", user.displayName);
    if (displayName === null) return;
    const email = prompt("Email (optional):", user.email ?? "");
    if (email === null) return;
    const status = prompt('Status ("active" or "inactive"):', user.status) as any;
    const rolesStr = prompt("Role IDs (comma-separated):", user.roles.join(", "));
    if (rolesStr === null) return;
    const pin = prompt("PIN (leave empty to keep current):", "");
    if (pin === null) return;

    try {
      setBusy(true);
      setMsg(null);
      await apiSend<User>("/api/efactory/users", "PUT", {
        username: user.username,
        displayName: displayName.trim(),
        email: email.trim() || undefined,
        status: status === "inactive" ? "inactive" : "active",
        roles: uniq(rolesStr.split(",").map(s => s.trim())),
        pin: pin.trim() || undefined,
      });
      await refreshAll();
      setMsg({ kind: "ok", text: "User updated." });
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Failed to update user" });
    } finally {
      setBusy(false);
    }
  }

  async function deleteUser(id: string) {
    const yes = confirm(`Delete user "${id}"?`);
    if (!yes) return;
    try {
      setBusy(true);
      setMsg(null);
      await apiDelete(`/api/efactory/users?id=${encodeURIComponent(id)}`);
      await refreshAll();
      setMsg({ kind: "ok", text: "User deleted." });
    } catch (e: any) {
      setMsg({ kind: "err", text: e?.message ?? "Failed to delete user" });
    } finally {
      setBusy(false);
    }
  }

  function toggleRole(roleId: string) {
    setURoleIds(prev => (prev.includes(roleId) ? prev.filter(r => r !== roleId) : [...prev, roleId]));
  }

  return (
    <div className="min-h-screen bg-black text-zinc-100 px-10 py-14">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight">Users & Roles</h1>
            <p className="mt-2 text-sm text-zinc-400">CRUD: Roles, Users (dev registry)</p>
          </div>
          <div className="text-xs text-zinc-400">{busy ? "Working..." : "Ready"}</div>
        </div>

        {msg && (
          <div
            className={`mt-6 rounded-xl border px-4 py-3 text-sm ${
              msg.kind === "ok"
                ? "border-emerald-900/60 bg-emerald-950/25 text-emerald-200"
                : "border-rose-900/60 bg-rose-950/25 text-rose-200"
            }`}
          >
            {msg.text}
          </div>
        )}

        <div className="mt-8 flex gap-3">
          <a
            href="/efactory/admin"
            className="rounded-xl border border-zinc-800 bg-zinc-950/40 px-3 py-2 text-sm hover:bg-zinc-900/30"
          >
            Back to Admin
          </a>
          <button
            onClick={() => refreshAll()}
            className="rounded-xl border border-zinc-800 bg-zinc-950/40 px-3 py-2 text-sm hover:bg-zinc-900/30"
          >
            Refresh
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Roles */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/40 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">Roles</h2>
              <span className="text-xs text-zinc-400">{roles.length}</span>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                value={rId}
                onChange={(e) => setRId(e.target.value)}
                placeholder="role id (e.g. admin)"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              />
              <input
                value={rName}
                onChange={(e) => setRName(e.target.value)}
                placeholder="role name"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              />
              <select
                value={rStatus}
                onChange={(e) => setRStatus(e.target.value as any)}
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              >
                <option value="active">active</option>
                <option value="inactive">inactive</option>
              </select>
            </div>

            <div className="mt-3">
              <textarea
                value={rPerms}
                onChange={(e) => setRPerms(e.target.value)}
                rows={3}
                placeholder="permissions (comma-separated)"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              />
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={saveRole}
                className="rounded-xl border border-zinc-800 bg-zinc-950/40 px-3 py-2 text-sm hover:bg-zinc-900/30"
              >
                Save Role
              </button>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-zinc-900">
              <table className="w-full text-sm">
                <thead className="bg-zinc-950/70 text-zinc-400">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">id</th>
                    <th className="px-4 py-3 text-left font-medium">name</th>
                    <th className="px-4 py-3 text-left font-medium">perms</th>
                    <th className="px-4 py-3 text-left font-medium">actions</th>
                  </tr>
                </thead>
                <tbody>
                  {roles.length === 0 ? (
                    <tr>
                      <td className="px-4 py-4 text-zinc-500" colSpan={4}>No roles found.</td>
                    </tr>
                  ) : (
                    roles.map(r => (
                      <tr key={r.id} className="hover:bg-zinc-900/30">
                        <td className="px-4 py-3 font-mono text-xs text-zinc-300">{r.id}</td>
                        <td className="px-4 py-3">{r.name}</td>
                        <td className="px-4 py-3 text-zinc-400">{r.permissions.length}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            <button onClick={() => editRole(r)} className="text-xs underline text-zinc-300 hover:text-white">Edit</button>
                            <button onClick={() => deleteRoleOnly(r.id)} className="text-xs underline text-rose-300 hover:text-rose-200">Delete</button>
                            <button onClick={() => deleteRoleCascade(r.id)} className="text-xs underline text-rose-300 hover:text-rose-200">Delete+Cascade</button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4">
              <a href="/api/efactory/roles" target="_blank" className="text-xs text-zinc-400 underline hover:text-zinc-200">
                Open roles API
              </a>
            </div>
          </div>

          {/* Users */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/40 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">Users</h2>
              <span className="text-xs text-zinc-400">{users.length}</span>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                value={uUsername}
                onChange={(e) => setUUsername(e.target.value)}
                placeholder="username"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              />
              <input
                value={uDisplay}
                onChange={(e) => setUDisplay(e.target.value)}
                placeholder="display name"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              />
              <input
                value={uEmail}
                onChange={(e) => setUEmail(e.target.value)}
                placeholder="email (optional)"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              />
              <select
                value={uStatus}
                onChange={(e) => setUStatus(e.target.value as any)}
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              >
                <option value="active">active</option>
                <option value="inactive">inactive</option>
              </select>
              <input
                value={uPin}
                onChange={(e) => setUPin(e.target.value)}
                placeholder="PIN (optional; write to update)"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm outline-none"
              />
            </div>

            <div className="mt-3 rounded-xl border border-zinc-900 bg-zinc-950/30 p-3">
              <div className="text-xs text-zinc-400 mb-2">Assign Roles</div>
              <div className="flex flex-wrap gap-2">
                {roles.length === 0 ? (
                  <span className="text-xs text-zinc-500">Create roles first.</span>
                ) : (
                  roles.map(r => (
                    <button
                      key={r.id}
                      onClick={() => toggleRole(r.id)}
                      className={`rounded-xl border px-3 py-1 text-xs ${
                        uRoleIds.includes(r.id)
                          ? "border-emerald-900/60 bg-emerald-950/25 text-emerald-200"
                          : "border-zinc-800 bg-zinc-950/40 text-zinc-300 hover:text-white"
                      }`}
                      title={r.name}
                    >
                      {r.id}
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={saveUser}
                className="rounded-xl border border-zinc-800 bg-zinc-950/40 px-3 py-2 text-sm hover:bg-zinc-900/30"
              >
                Save User
              </button>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-zinc-900">
              <table className="w-full text-sm">
                <thead className="bg-zinc-950/70 text-zinc-400">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">username</th>
                    <th className="px-4 py-3 text-left font-medium">display</th>
                    <th className="px-4 py-3 text-left font-medium">roles</th>
                    <th className="px-4 py-3 text-left font-medium">status</th>
                    <th className="px-4 py-3 text-left font-medium">actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td className="px-4 py-4 text-zinc-500" colSpan={5}>No users found.</td>
                    </tr>
                  ) : (
                    users.map(u => (
                      <tr key={u.id} className="hover:bg-zinc-900/30">
                        <td className="px-4 py-3 font-mono text-xs text-zinc-300">{u.username}</td>
                        <td className="px-4 py-3">{u.displayName}</td>
                        <td className="px-4 py-3 text-zinc-400">
                          {u.roles.length ? u.roles.join(", ") : ""}
                        </td>
                        <td className="px-4 py-3 text-zinc-400">{u.status}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button onClick={() => editUser(u)} className="text-xs underline text-zinc-300 hover:text-white">Edit</button>
                            <button onClick={() => deleteUser(u.id)} className="text-xs underline text-rose-300 hover:text-rose-200">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4">
              <a href="/api/efactory/users" target="_blank" className="text-xs text-zinc-400 underline hover:text-zinc-200">
                Open users API
              </a>
            </div>

            <div className="mt-4 text-xs text-zinc-500">
              PIN stored as sha256 (dev-only). لاحقا سنستبدله بـ Auth حقيقي.
            </div>
          </div>
        </div>

        <div className="mt-10 text-xs text-zinc-500">
          Data files:
          <div className="mt-2 font-mono text-[11px] text-zinc-600">
            data/users/roles.json &nbsp;|&nbsp; data/users/users.json
          </div>
        </div>
      </div>
    </div>
  );
}
