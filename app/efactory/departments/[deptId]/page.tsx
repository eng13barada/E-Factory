"use client";

import { useParams } from "next/navigation";
import EFDeptConsole from "../../_components/EFDeptConsole";
import { assertDeptId } from "../../_lib/registry";

export default function DepartmentConsolePage() {
  const params = useParams();
  const deptIdRaw = (params?.deptId ?? "") as string;

  if (!assertDeptId(deptIdRaw)) {
    // show inside console for graceful UX
    return <EFDeptConsole deptId={"production"} />;
  }

  return <EFDeptConsole deptId={deptIdRaw} />;
}