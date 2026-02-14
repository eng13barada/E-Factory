import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

export type Tenant = {
  id: string;
  tenant: string;
  tenantId: string;
  name: string;
  status: "active" | "inactive";
};

export type Factory = {
  id: string;
  tenant: string;
  tenantId: string;
  name: string;
  location: string;
  status: "active" | "inactive";
};

export type Role = {
  id: string;              // e.g. admin, supervisor, qc
  name: string;            // display label
  permissions: string[];   // e.g. ["tenants:read","users:write"]
  status: "active" | "inactive";
};

export type User = {
  id: string;              // slug(username)
  username: string;        // login handle
  displayName: string;
  email?: string;
  roles: string[];         // role IDs
  status: "active" | "inactive";
  pinHash?: string;        // sha256(pin) — dev-only
};

const DATA_DIR = path.join(process.cwd(), "data");
const TENANTS_FILE = path.join(DATA_DIR, "tenants", "tenants.json");
const FACTORIES_FILE = path.join(DATA_DIR, "factories", "factories.json");
const ROLES_FILE = path.join(DATA_DIR, "users", "roles.json");
const USERS_FILE = path.join(DATA_DIR, "users", "users.json");

async function ensureDirForFile(filePath: string) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
}

function stripBom(s: string) {
  return s.charCodeAt(0) === 0xfeff ? s.slice(1) : s;
}

async function readJsonFile<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const cleaned = stripBom(raw).trim();
    if (!cleaned) return fallback;
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}

async function writeJsonAtomic(filePath: string, data: any) {
  await ensureDirForFile(filePath);
  const tmp = `${filePath}.tmp`;
  const json = JSON.stringify(data, null, 2) + "\n";
  await fs.writeFile(tmp, json, "utf8");
  await fs.rm(filePath, { force: true });
  await fs.rename(tmp, filePath);
}

function slugify(input: string) {
  return (input || "")
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function uniq(arr: string[]) {
  return Array.from(new Set(arr.map(s => s.trim()).filter(Boolean)));
}

function hashPin(pin: string) {
  // dev-only; later we will replace with proper auth hashing + salt
  return crypto.createHash("sha256").update(pin, "utf8").digest("hex");
}

/** ---------------- Tenants ---------------- */
export async function listTenants(): Promise<Tenant[]> {
  return readJsonFile<Tenant[]>(TENANTS_FILE, []);
}

export async function upsertTenant(payload: Partial<Tenant>): Promise<Tenant> {
  const tenants = await listTenants();

  const id = slugify(payload.tenantId || payload.tenant || payload.id || "");
  const name = (payload.name || "").trim();
  const status = (payload.status as any) === "inactive" ? "inactive" : "active";

  if (!id) throw new Error("tenantId is required");
  if (!name) throw new Error("name is required");

  const tenant: Tenant = {
    id,
    tenant: payload.tenant ? slugify(payload.tenant) : id,
    tenantId: payload.tenantId ? slugify(payload.tenantId) : id,
    name,
    status,
  };

  const idx = tenants.findIndex(t => t.id === id || t.tenantId === id);
  if (idx >= 0) tenants[idx] = { ...tenants[idx], ...tenant };
  else tenants.push(tenant);

  await writeJsonAtomic(TENANTS_FILE, tenants);
  return tenant;
}

export async function deleteTenant(id: string, cascade: boolean): Promise<{ deleted: boolean; cascadedFactories: number }> {
  const tenants = await listTenants();
  const before = tenants.length;
  const next = tenants.filter(t => !(t.id === id || t.tenantId === id));

  let cascadedFactories = 0;
  if (cascade) {
    const factories = await listFactories();
    const fNext = factories.filter(f => !(f.tenantId === id || f.tenant === id));
    cascadedFactories = factories.length - fNext.length;
    await writeJsonAtomic(FACTORIES_FILE, fNext);
  }

  await writeJsonAtomic(TENANTS_FILE, next);
  return { deleted: next.length !== before, cascadedFactories };
}

/** ---------------- Factories ---------------- */
export async function listFactories(): Promise<Factory[]> {
  return readJsonFile<Factory[]>(FACTORIES_FILE, []);
}

export async function listFactoriesByTenant(tenantKey: string): Promise<Factory[]> {
  const factories = await listFactories();
  const k = slugify(tenantKey);
  return factories.filter(f => f.tenantId === k || f.tenant === k);
}

export async function upsertFactory(payload: Partial<Factory>): Promise<Factory> {
  const factories = await listFactories();

  const tenantId = slugify(payload.tenantId || payload.tenant || "");
  const id = slugify(payload.id || "");
  const name = (payload.name || "").trim();
  const location = (payload.location || "").trim();
  const status = (payload.status as any) === "inactive" ? "inactive" : "active";

  if (!tenantId) throw new Error("tenantId is required");
  if (!id) throw new Error("id is required");
  if (!name) throw new Error("name is required");
  if (!location) throw new Error("location is required");

  const factory: Factory = {
    id,
    tenant: payload.tenant ? slugify(payload.tenant) : tenantId,
    tenantId,
    name,
    location,
    status,
  };

  const idx = factories.findIndex(f => f.id === id);
  if (idx >= 0) factories[idx] = { ...factories[idx], ...factory };
  else factories.push(factory);

  await writeJsonAtomic(FACTORIES_FILE, factories);
  return factory;
}

export async function deleteFactory(id: string): Promise<{ deleted: boolean }> {
  const factories = await listFactories();
  const before = factories.length;
  const next = factories.filter(f => f.id !== id);
  await writeJsonAtomic(FACTORIES_FILE, next);
  return { deleted: next.length !== before };
}

/** ---------------- Roles ---------------- */
export async function listRoles(): Promise<Role[]> {
  return readJsonFile<Role[]>(ROLES_FILE, []);
}

export async function upsertRole(payload: Partial<Role>): Promise<Role> {
  const roles = await listRoles();

  const id = slugify(payload.id || "");
  const name = (payload.name || "").trim();
  const status = (payload.status as any) === "inactive" ? "inactive" : "active";
  const permissions = uniq((payload.permissions || []) as string[]);

  if (!id) throw new Error("role id is required");
  if (!name) throw new Error("role name is required");

  const role: Role = { id, name, permissions, status };

  const idx = roles.findIndex(r => r.id === id);
  if (idx >= 0) roles[idx] = { ...roles[idx], ...role };
  else roles.push(role);

  await writeJsonAtomic(ROLES_FILE, roles);
  return role;
}

export async function deleteRole(id: string, cascadeUsers: boolean): Promise<{ deleted: boolean; usersUpdated: number }> {
  const roles = await listRoles();
  const before = roles.length;
  const next = roles.filter(r => r.id !== id);

  let usersUpdated = 0;
  if (cascadeUsers) {
    const users = await listUsers();
    const uNext = users.map(u => {
      const newRoles = u.roles.filter(rid => rid !== id);
      if (newRoles.length !== u.roles.length) {
        usersUpdated++;
        return { ...u, roles: newRoles };
      }
      return u;
    });
    await writeJsonAtomic(USERS_FILE, uNext);
  }

  await writeJsonAtomic(ROLES_FILE, next);
  return { deleted: next.length !== before, usersUpdated };
}

/** ---------------- Users ---------------- */
export async function listUsers(): Promise<User[]> {
  return readJsonFile<User[]>(USERS_FILE, []);
}

export async function upsertUser(payload: any): Promise<User> {
  const users = await listUsers();
  const roles = await listRoles();

  const username = (payload.username || payload.id || "").toString().trim();
  const id = slugify(username);
  const displayName = (payload.displayName || "").toString().trim();
  const email = (payload.email || "").toString().trim() || undefined;
  const status = payload.status === "inactive" ? "inactive" : "active";

  const roleIds = uniq((payload.roles || payload.roleIds || []) as string[]);
  const allowedRoleIds = new Set(roles.map(r => r.id));
  const normalizedRoleIds = roleIds.filter(rid => allowedRoleIds.has(slugify(rid)));

  if (!id) throw new Error("username is required");
  if (!displayName) throw new Error("displayName is required");

  const nextUser: User = {
    id,
    username,
    displayName,
    email,
    roles: normalizedRoleIds.map(slugify),
    status,
  };

  const pin = (payload.pin || "").toString().trim();
  if (pin) nextUser.pinHash = hashPin(pin);

  const idx = users.findIndex(u => u.id === id);
  if (idx >= 0) {
    // preserve existing pinHash unless provided
    const keepPin = users[idx].pinHash;
    users[idx] = { ...users[idx], ...nextUser, pinHash: nextUser.pinHash ?? keepPin };
  } else {
    users.push(nextUser);
  }

  await writeJsonAtomic(USERS_FILE, users);
  return users.find(u => u.id === id)!;
}

export async function deleteUser(id: string): Promise<{ deleted: boolean }> {
  const users = await listUsers();
  const before = users.length;
  const next = users.filter(u => u.id !== id && u.username !== id);
  await writeJsonAtomic(USERS_FILE, next);
  return { deleted: next.length !== before };
}
