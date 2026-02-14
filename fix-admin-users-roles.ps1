$ROOT="D:\E-Factory_RiyadhStone_WebApp\RS_EF-System"
$TS = Get-Date -Format "yyyyMMdd-HHmmss"

Write-Host "== 0) Quick redirect check ==" -ForegroundColor Cyan
curl.exe -I "http://127.0.0.1:3000/efactory/admin/users" 2>$null | Select-Object -First 20
curl.exe -I "http://127.0.0.1:3000/efactory/admin/roles" 2>$null | Select-Object -First 20

Write-Host "`n== 1) Backup + disable middleware (common redirect source) ==" -ForegroundColor Cyan
Get-ChildItem -Path "$ROOT" -File -Filter "middleware.*" -ErrorAction SilentlyContinue | ForEach-Object {
  $bak = "$($_.FullName).bak.$TS"
  Rename-Item -Path $_.FullName -NewName $bak -Force
  Write-Host "Disabled: $($_.Name) -> $bak" -ForegroundColor Yellow
}

Write-Host "`n== 2) Disable Pages Router admin override if exists ==" -ForegroundColor Cyan
if (Test-Path "$ROOT\pages\efactory\admin") {
  Rename-Item -Path "$ROOT\pages\efactory\admin" -NewName ("admin__disabled__" + $TS) -Force
  Write-Host "Disabled: pages/efactory/admin (can override app router)" -ForegroundColor Yellow
}

Write-Host "`n== 3) Disable any dynamic route dirs under app/efactory/admin (catch-all) ==" -ForegroundColor Cyan
if (Test-Path "$ROOT\app\efactory\admin") {
  Get-ChildItem -Path "$ROOT\app\efactory\admin" -Directory -Recurse -ErrorAction SilentlyContinue |
    Where-Object { $_.Name.StartsWith('[') } |
    ForEach-Object {
      $newName = ($_.Name + "__disabled__" + $TS)
      Rename-Item -Path $_.FullName -NewName $newName -Force
      Write-Host "Disabled dynamic dir: $($_.FullName) -> $newName" -ForegroundColor Yellow
    }
}

Write-Host "`n== 4) Ensure folders exist ==" -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path "$ROOT\app\efactory\admin\users" | Out-Null
New-Item -ItemType Directory -Force -Path "$ROOT\app\efactory\admin\roles" | Out-Null

Write-Host "`n== 5) Replace admin layout with SOLID visible header (no transparency) ==" -ForegroundColor Cyan
if (Test-Path "$ROOT\app\efactory\admin\layout.tsx") {
  Copy-Item "$ROOT\app\efactory\admin\layout.tsx" "$ROOT\app\efactory\admin\layout.tsx.bak.$TS" -Force
}
Set-Content -Encoding UTF8 -Path "$ROOT\app\efactory\admin\layout.tsx" -Value @'
import Link from "next/link";
import type { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-black to-black text-zinc-100">
      <header className="sticky top-0 z-50 border-b border-white/15 bg-zinc-950 shadow-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-white/10 ring-1 ring-white/15" />
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-wide text-white">E-Factory Admin</div>
              <div className="text-[11px] text-zinc-400">Dev Registry</div>
            </div>
          </div>

          <nav className="flex items-center gap-2 text-sm">
            <Link className="rounded-md px-3 py-2 text-zinc-200 hover:bg-white/10" href="/efactory/admin">
              Tenants &amp; Factories
            </Link>
            <Link className="rounded-md px-3 py-2 text-zinc-200 hover:bg-white/10" href="/efactory/admin/roles">
              Roles
            </Link>
            <Link className="rounded-md px-3 py-2 text-zinc-200 hover:bg-white/10" href="/efactory/admin/users">
              Users
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
