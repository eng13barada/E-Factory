"use client";

import React, { useMemo, useState } from "react";
import { t } from "./ef-i18n";
import { useEF } from "./EFShell";
import { EFStackedBar } from "./EFCharts";

type TaskType = "communications" | "documents" | "field" | "review" | "decisions";

type Task = {
  id: string;
  title_en: string;
  title_ar: string;
  type: TaskType;
  duration_h: number;
  priority: 1 | 2 | 3;
  close_in_days: number;
  remind_h_before: number;
  postponed_count: number;
  postponed_max_days?: number;
};

const DEFAULT: Task[] = [
  { id: "t1", title_en: "Confirm tenant + factory data", title_ar: "تأكيد بيانات المستأجر والمصنع", type: "review", duration_h: 1, priority: 1, close_in_days: 1, remind_h_before: 3, postponed_count: 0 },
  { id: "t2", title_en: "Create core departments", title_ar: "إنشاء الأقسام الأساسية", type: "decisions", duration_h: 1.5, priority: 1, close_in_days: 2, remind_h_before: 6, postponed_count: 0 },
  { id: "t3", title_en: "Define roles & permissions", title_ar: "تعريف الأدوار والصلاحيات", type: "documents", duration_h: 2, priority: 1, close_in_days: 2, remind_h_before: 8, postponed_count: 0 },
  { id: "t4", title_en: "Create admin user + assign roles", title_ar: "إنشاء مستخدم إداري وتعيين الأدوار", type: "review", duration_h: 1, priority: 2, close_in_days: 3, remind_h_before: 8, postponed_count: 0 },
  { id: "t5", title_en: "Client onboarding (first request)", title_ar: "تهيئة العميل (أول طلب)", type: "communications", duration_h: 1, priority: 2, close_in_days: 3, remind_h_before: 12, postponed_count: 0 },
  { id: "t6", title_en: "Site visit scheduling (if needed)", title_ar: "جدولة زيارة الموقع (عند الحاجة)", type: "field", duration_h: 2, priority: 3, close_in_days: 5, remind_h_before: 24, postponed_count: 0 },
];

function kindColor(type: TaskType) {
  if (type === "communications") return "blue";
  if (type === "documents") return "amber";
  if (type === "field") return "green";
  if (type === "review") return "gray";
  return "red";
}

function Modal({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="ef-modal-backdrop" role="dialog" aria-modal="true">
      <div className="ef-modal">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="text-base font-semibold">{title}</div>
          <button className="ef-link px-3 py-2" onClick={onClose}>{t("en","close")}</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export default function EFTaskPlanner({ compact }: { compact?: boolean }) {
  const { lang } = useEF();
  const [tasks, setTasks] = useState<Task[]>(DEFAULT);
  const [open, setOpen] = useState(false);
  const [risk, setRisk] = useState<{ title: string; lines: string[] } | null>(null);

  const totals = useMemo(() => {
    const m = { communications:0, documents:0, field:0, review:0, decisions:0 };
    tasks.forEach(tk => { m[tk.type] += tk.duration_h; });
    return m;
  }, [tasks]);

  const bars = useMemo(() => ([
    { label: lang==="ar" ? "اتصالات" : "Communications", value: totals.communications, color: "blue" as const },
    { label: lang==="ar" ? "مستندات" : "Documents", value: totals.documents, color: "amber" as const },
    { label: lang==="ar" ? "ميداني" : "Field", value: totals.field, color: "green" as const },
    { label: lang==="ar" ? "مراجعة" : "Review", value: totals.review, color: "gray" as const },
    { label: lang==="ar" ? "قرارات" : "Decisions", value: totals.decisions, color: "red" as const },
  ]), [totals, lang]);

  const totalHours = useMemo(() => tasks.reduce((a,b)=>a+b.duration_h,0), [tasks]);

  const move = (idx: number, dir: -1 | 1) => {
    const ni = idx + dir;
    if (ni < 0 || ni >= tasks.length) return;
    const copy = [...tasks];
    const tmp = copy[idx];
    copy[idx] = copy[ni];
    copy[ni] = tmp;
    setTasks(copy);
  };

  const postpone = (idx: number, maxDays: number) => {
    const copy = [...tasks];
    const tk = { ...copy[idx] };
    tk.postponed_count += 1;
    tk.postponed_max_days = maxDays;
    copy[idx] = tk;
    setTasks(copy);

    const lines = lang==="ar"
      ? [
          `تم التأجيل ${tk.postponed_count} مرة.`,
          "كل تأجيل يزيد احتمال تراكم المهام وتعطيل الاعتمادات.",
          "اقفل المهمة مبكرا لتقليل المخاطر التشغيلية."
        ]
      : [
          `Postponed ${tk.postponed_count} time(s).`,
          "Each postpone increases backlog and delays approvals.",
          "Close early to reduce operational risk."
        ];
    setRisk({ title: lang==="ar" ? "تنبيه مخاطر التأجيل" : "Postpone risk warning", lines });
  };

  return (
    <>
      <section className="ef-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xl font-semibold text-white">{t(lang, "startup_briefing")}</div>
            <div className="mt-1 text-sm text-zinc-400">
              {lang==="ar"
                ? `خطة مقترحة: ${tasks.length} مهام  إجمالي ${totalHours.toFixed(1)} ساعة.`
                : `Suggested plan: ${tasks.length} tasks  total ${totalHours.toFixed(1)} hours.`}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="ef-badge ef-glow-green"><span className="ef-dot ef-dot-green"></span>{t(lang,"active")}</span>
            <span className="ef-badge ef-glow-blue"><span className="ef-dot ef-dot-blue"></span>{lang==="ar" ? "خطة قابلة للتعديل" : "Editable plan"}</span>
            <button className="ef-link px-4 py-2 text-sm" onClick={() => setOpen(true)}>
              {t(lang, "expand")}
            </button>
          </div>
        </div>

        {!compact ? (
          <div className="mt-5 ef-panel p-5">
            <div className="text-sm font-semibold text-white">{lang==="ar" ? "طبيعة المهام (جهد ذهني/بدني)" : "Workload nature (mental/physical)"}</div>
            <div className="mt-3">
              <EFStackedBar items={bars} />
            </div>
          </div>
        ) : null}
      </section>

      <Modal title={lang==="ar" ? "تفاصيل الخطة اليومية" : "Plan details"} open={open} onClose={() => setOpen(false)}>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="ef-card p-5">
            <div className="text-sm font-semibold">{lang==="ar" ? "الدايغرام (تسلسل مبسط)" : "Diagram (simplified flow)"}</div>
            <div className="mt-4 flex flex-wrap gap-2">
              {tasks.map((tk, i) => (
                <div key={tk.id} className={`ef-badge ef-glow-${kindColor(tk.type)}`}>
                  <span className={`ef-dot ef-dot-${kindColor(tk.type)}`}></span>
                  <span className="text-sm">{i+1}. {lang==="ar" ? tk.title_ar : tk.title_en}</span>
                </div>
              ))}
            </div>
            <div className="ef-hint">
              {lang==="ar"
                ? "يمكنك إعادة ترتيب المهام () وتأجيل مهمة مع حد أقصى للمدة."
                : "You can reorder tasks () and postpone with a max allowed window."}
            </div>
          </div>

          <div className="ef-card p-5">
            <div className="text-sm font-semibold">{lang==="ar" ? "نسب أنواع المهام" : "Task-type distribution"}</div>
            <div className="mt-3">
              <EFStackedBar items={bars} />
            </div>
          </div>
        </div>

        <div className="mt-4 ef-card p-5">
          <div className="text-sm font-semibold">{lang==="ar" ? "قائمة المهام (تعديل)" : "Tasks (edit)"}</div>

          <div className="mt-4 space-y-3">
            {tasks.map((tk, idx) => (
              <div key={tk.id} className="rounded-xl border border-white/10 bg-black/25 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white">
                      {idx+1}. {lang==="ar" ? tk.title_ar : tk.title_en}
                    </div>
                    <div className="mt-1 text-xs text-zinc-400">
                      {lang==="ar"
                        ? `المدة: ${tk.duration_h}س  الأولوية: P${tk.priority}  الإغلاق خلال: ${tk.close_in_days} يوم  تذكير قبل: ${tk.remind_h_before}س`
                        : `Duration: ${tk.duration_h}h  Priority: P${tk.priority}  Close in: ${tk.close_in_days}d  Reminder: ${tk.remind_h_before}h`}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button className="ef-link px-3 py-2 text-sm" onClick={() => move(idx, -1)}></button>
                    <button className="ef-link px-3 py-2 text-sm" onClick={() => move(idx, 1)}></button>

                    <div className="flex items-center gap-2">
                      <select className="w-40" defaultValue="2" onChange={(e) => postpone(idx, parseInt(e.target.value,10))}>
                        <option value="1">{lang==="ar" ? "تأجيل 1 يوم" : "Postpone 1 day"}</option>
                        <option value="2">{lang==="ar" ? "تأجيل 2 يوم" : "Postpone 2 days"}</option>
                        <option value="3">{lang==="ar" ? "تأجيل 3 أيام" : "Postpone 3 days"}</option>
                        <option value="5">{lang==="ar" ? "تأجيل 5 أيام" : "Postpone 5 days"}</option>
                      </select>
                      <span className="ef-badge ef-glow-gray">
                        <span className="ef-dot ef-dot-gray"></span>
                        {lang==="ar" ? `مرات التأجيل: ${tk.postponed_count}` : `Postpones: ${tk.postponed_count}`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 ef-hint">
            {lang==="ar"
              ? "قواعد التنبيه والمهل قابلة للتثبيت لاحقا ضمن سياسات النظام. (حاليا نموذج تشغيلي)"
              : "Alert rules and due windows will be finalized later under system policies. (Operational prototype)"}
          </div>
        </div>

        {risk ? (
          <div className="mt-4 ef-card p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">{risk.title}</div>
              <button className="ef-link px-3 py-2 text-sm" onClick={() => setRisk(null)}>{t(lang, "ok")}</button>
            </div>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-zinc-200">
              {risk.lines.map((x,i)=>(<li key={i}>{x}</li>))}
            </ul>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
