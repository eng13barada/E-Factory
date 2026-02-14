export type Dept = { id: string; name: string; short: string; color: "green"|"blue"|"amber"|"gray" };
export const DEPTS: Dept[] = [
  { id:"production",  name:"Production",        short:"Line outputs & shifts",              color:"green" },
  { id:"quality",     name:"Quality Control",   short:"Specs, NCR, approvals",             color:"blue"  },
  { id:"hse",         name:"HSE",               short:"Safety, incidents, audits",         color:"amber" },
  { id:"maintenance", name:"Maintenance",       short:"Downtime, PM tasks",                color:"gray"  },
  { id:"warehouse",   name:"Warehouse",         short:"Stock, receiving, issuing",         color:"gray"  },
  { id:"logistics",   name:"Logistics",         short:"Dispatch, delivery, tracking",      color:"blue"  },
  { id:"planning",    name:"Planning",          short:"Schedules & capacity",              color:"green" },
  { id:"procurement", name:"Procurement",       short:"RFQ, PO, suppliers",                color:"amber" },
  { id:"finance",     name:"Finance",           short:"Costs, invoices, margins",          color:"gray"  },
  { id:"hr",          name:"Human Resources",   short:"Headcount, attendance",             color:"blue"  },
  { id:"engineering", name:"Engineering",       short:"Methods, drawings, change control", color:"green" },
  { id:"it",          name:"IT / Systems",      short:"Access, uptime, devices",           color:"gray"  },
];