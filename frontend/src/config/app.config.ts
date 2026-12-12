export interface AppConfig {
  readonly title: string;
  readonly pageTitle: string;
  readonly version: string;
  /** What the OS window shows: version first, then the document title. */
  readonly windowTitle: string;
  readonly menu: readonly string[];
  readonly store: { readonly id: number; readonly name: string };
  readonly user: { readonly id: number; readonly name: string; readonly login: string };
  readonly posName: string;
  readonly server: string;
  readonly offers: string;
  readonly supportLine: string;
  readonly warning: string;
  readonly ticker: string;
  readonly hotline: string;
  readonly sessionNote: string;
}

export const APP_CONFIG: AppConfig = {
  title: "فـاتـــورة بيـــع توصيل منزلي",
  pageTitle: "فــاتـــورة البيـــع",
  version: "e-Plus 13.0.92",
  windowTitle: "e-Plus 13.0.92 - [فاتورة بيع توصيل منزلى]",
  menu: ["بيانات عامة", "مخازن", "مشتريات", "موردين", "مبيعات", "عملاء", "حسابات", "B2B", "شئون عاملين", "إطار", "مساعدة"],
  store: { id: 1, name: "الصيدلية" },
  user: { id: 1, name: "د صبري", login: "admin" },
  posName: "نقطة البيع",
  server: "(local)",
  offers: "لا توجد عروض جديدة للعميل",
  supportLine: "لخدمة الدعم الفني يرجى الاتصال: 0000000000",
  warning: "تحذير : هذه النسخة مرخصة للاستخدام داخل الفرع المسجل فقط، ويمنع نسخها أو تداولها خارج الشركة.",
  ticker: "الرد السريع لطلبيات الـ B2B يعمل الآن في جميع الفروع",
  hotline: "لخدمة الدعم الفني في كونكت يرجى الأتصال: 0233380091 - 01227420455",
  sessionNote: "This is a non-commercial session.",
};
