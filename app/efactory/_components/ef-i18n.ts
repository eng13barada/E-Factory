export type EFLang = "en" | "ar";
export type EFTheme = "dark" | "light";

const DICT: Record<EFLang, Record<string, string>> = {
  en: {
    ef_title: "E-Factory",
    ef_subtitle: "Digital Fabrication & Operations Core",
    admin: "Admin",
    client: "Client",
    open_admin: "Open Admin Console",
    open_client: "Open Client Dashboard",
    settings: "Settings",
    help: "Help",
    close: "Close",
    theme: "Theme",
    dark: "Dark",
    light: "Light",
    language: "Language",
    english: "English",
    arabic: "Arabic",
    active: "Active",
    optional: "Optional",
    neutral: "Neutral",
    alert: "Alert",
    warning: "Warning",
    tenant: "Tenant",
    startup_briefing: "Startup Briefing",
    expand: "Expand",
    collapse: "Collapse",
    postpone: "Postpone",
    confirm_postpone: "Confirm postpone",
    risks: "Risks",
    ok: "OK",
    add_custom_action: "Add Custom Action",
    describe_request: "Describe your request",
    generate_questions: "Generate confirmation questions",
    draft_action: "Draft action",
    submit_review: "Submit for review",
    send: "Send",
    ai_chat: "AI Chat (placeholder)",
  },
  ar: {
    ef_title: "E-Factory",
    ef_subtitle: "نواة التشغيل والتصنيع الرقمي",
    admin: "الإدارة",
    client: "العميل",
    open_admin: "فتح لوحة الإدارة",
    open_client: "فتح لوحة العميل",
    settings: "الإعدادات",
    help: "المساعدة",
    close: "إغلاق",
    theme: "المظهر",
    dark: "داكن",
    light: "فاتح",
    language: "اللغة",
    english: "English",
    arabic: "العربية",
    active: "نشط",
    optional: "اختياري",
    neutral: "محايد",
    alert: "إنذار",
    warning: "تحذير",
    tenant: "المستأجر",
    startup_briefing: "ملخص بدء التشغيل",
    expand: "توسيع",
    collapse: "طي",
    postpone: "تأجيل",
    confirm_postpone: "تأكيد التأجيل",
    risks: "المخاطر",
    ok: "حسنا",
    add_custom_action: "إضافة إجراء خاص",
    describe_request: "صف طلبك",
    generate_questions: "توليد أسئلة تأكيد",
    draft_action: "مسودة الإجراء",
    submit_review: "إرسال للمراجعة",
    send: "إرسال",
    ai_chat: "دردشة ذكاء (تجريبية)",
  },
};

export function t(lang: EFLang, key: string): string {
  return DICT[lang][key] ?? key;
}

export type ProcessInfo = {
  title: string;
  from: string;
  to: string;
  output: string[];
  impact: string;
  risk: string[];
};

export function getProcess(lang: EFLang, path: string): ProcessInfo {
  const isAr = lang === "ar";
  const P: Record<string, ProcessInfo> = {
    "/efactory": {
      title: isAr ? "مدخل النظام" : "System Entry",
      from: isAr ? "المستخدم" : "User",
      to: isAr ? "لوحات النظام" : "Dashboards",
      output: [isAr ? "اختيار المسار الصحيح" : "Correct route selection"],
      impact: isAr ? "تقليل العشوائية منذ البداية." : "Reduces chaos from the first click.",
      risk: [isAr ? "دخول مسار خاطئ = قرارات ناقصة." : "Wrong route = incomplete decisions."],
    },
    "/efactory/admin": {
      title: isAr ? "لوحة الإدارة" : "Admin Console",
      from: isAr ? "مدير النظام" : "System Admin",
      to: isAr ? "السجل التشغيلي" : "Operational Registry",
      output: [
        isAr ? "مصانع/أقسام/أدوار/مستخدمين" : "Factories/Departments/Roles/Users",
        isAr ? "جاهزية التشغيل" : "Operational readiness",
      ],
      impact: isAr ? "يبني أساس الصلاحيات والتشغيل." : "Builds the foundation for permissions and operations.",
      risk: [
        isAr ? "أي نقص هنا سينفجر لاحقا كفوضى صلاحيات." : "Gaps here become permission chaos later.",
      ],
    },
    "/efactory/admin/tenants-factories": {
      title: isAr ? "المستأجرون والمصانع" : "Tenants & Factories",
      from: isAr ? "مدير النظام" : "Admin",
      to: isAr ? "سجل المصانع" : "Factories Registry",
      output: [
        isAr ? "Tenant + Factory جاهزة" : "Ready tenant + factory",
        isAr ? "مرجعية تشغيل" : "Operational reference",
      ],
      impact: isAr ? "بدون مصنع معرف لن تعمل بقية الأقسام بشكل صحيح." : "Without a factory, the rest cannot be wired correctly.",
      risk: [
        isAr ? "تعريفات ناقصة = بيانات مشتتة." : "Incomplete definition = scattered data.",
      ],
    },
    "/efactory/admin/departments": {
      title: isAr ? "إدارة الأقسام" : "Departments",
      from: isAr ? "مدير النظام" : "Admin",
      to: isAr ? "الإدارات التشغيلية" : "Operational Teams",
      output: [
        isAr ? "هيكلة واضحة للأقسام" : "Clear departmental structure",
        isAr ? "مسارات مسؤولية" : "Responsibility routing",
      ],
      impact: isAr ? "كل إجراء لاحق سيسأل: أي قسم" : "Every later action asks: which department?",
      risk: [
        isAr ? "تجاوزها = مهام بلا مالك." : "Skipping = tasks with no owner.",
      ],
    },
    "/efactory/admin/roles": {
      title: isAr ? "الأدوار والصلاحيات" : "Roles & Permissions",
      from: isAr ? "مدير النظام" : "Admin",
      to: isAr ? "المستخدمون" : "Users",
      output: [
        isAr ? "صلاحيات مضبوطة" : "Controlled access",
        isAr ? "مساءلة واضحة" : "Clear accountability",
      ],
      impact: isAr ? "يمنع التضارب والعبث داخل النظام." : "Prevents conflicts and misuse.",
      risk: [isAr ? "صلاحيات واسعة = مخاطر تشغيل." : "Over-permissioned users = operational risk."],
    },
    "/efactory/admin/users": {
      title: isAr ? "المستخدمون" : "Users",
      from: isAr ? "مدير النظام" : "Admin",
      to: isAr ? "النظام" : "System",
      output: [
        isAr ? "حسابات مربوطة بأدوار" : "Accounts bound to roles",
        isAr ? "تتبع وهوية" : "Identity + traceability",
      ],
      impact: isAr ? "كل حدث لاحق يجب أن ينسب لشخص." : "Every future event must be attributable.",
      risk: [isAr ? "حسابات غير دقيقة = فقدان أثر." : "Bad accounts = lost traceability."],
    },
    "/efactory/client": {
      title: isAr ? "لوحة العميل" : "Client Dashboard",
      from: isAr ? "العميل" : "Client",
      to: isAr ? "فريق E-Factory" : "E-Factory Ops",
      output: [
        isAr ? "طلبات + مستندات + موافقات" : "Requests + docs + approvals",
        isAr ? "إجراءات مخصصة" : "Custom actions",
      ],
      impact: isAr ? "يحول تواصل العميل من رسائل مبعثرة إلى مسار مضبوط." : "Turns scattered messages into structured workflow.",
      risk: [isAr ? "بدون توثيق = نزاعات وتضارب." : "No traceability = disputes."],
    },
  };

  if (P[path]) return P[path];
  // prefix match fallback
  const hit = Object.keys(P).find((k) => path.startsWith(k));
  return (hit && P[hit]) || P["/efactory/admin"];
}

export function getHelp(lang: EFLang, path: string) {
  const isAr = lang === "ar";
  const proc = getProcess(lang, path);
  return {
    title: proc.title,
    good: [
      isAr ? "املأ الحقول بدقة (ID ثابت + اسم واضح + حالة صحيحة)." : "Fill fields precisely (stable ID + clear name + correct status).",
      isAr ? "اجعل الصلاحيات محددة  لا تمنح صلاحيات واسعة بلا داع." : "Keep permissions minimal; avoid broad access.",
      isAr ? "أغلق المهام اليومية قبل موعدها لتجنب تراكم المخاطر." : "Close daily tasks early to avoid risk accumulation.",
    ],
    bad: [
      isAr ? "إنشاء عناصر بأسماء عامة (Test/Temp)." : "Creating generic items (Test/Temp).",
      isAr ? "تأجيل متكرر بدون مبرر." : "Repeated postponement without rationale.",
      isAr ? "خلط صلاحيات العميل مع صلاحيات التشغيل." : "Mixing client roles with ops roles.",
    ],
    responsibilities: [
      isAr ? "Admin: تعريف البنية والصلاحيات." : "Admin: defines structure & access.",
      isAr ? "Ops: مراجعة الطلبات وتثبيت الإجراءات." : "Ops: reviews requests and formalizes actions.",
      isAr ? "Client: تقديم طلبات واضحة ومكتملة." : "Client: submits complete, clear requests.",
    ],
  };
}
