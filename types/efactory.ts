export type Tenant = {
  id: string;
  tenant: string;
  tenantId: string;
  name: string;
  status: "active" | "inactive" | string;
};

export type Factory = {
  id: string;
  tenant: string;
  tenantId: string;
  name: string;
  location: string;
  status: "active" | "inactive" | string;
};
