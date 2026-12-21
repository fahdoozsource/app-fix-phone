import type { AppLanguage } from '../types';

/** System telemetry is not a diagnostic measurement. Do not present unverified model conclusions as scan results. */
export function scanReply(lang: AppLanguage, heating: boolean): string {
  if (!heating) return lang === 'ar'
    ? 'دي قراءات النظام وقت الفحص فقط؛ مستوى الشحن أو الحرارة وحدهما ما يثبتوش سلامة البطارية ولا يحددوا سبب مشكلة الشحن. القراءة غير المتاحة مش دليل على عطل.\n\nلو الجهاز ساخن جدًا أو البطارية منتفخة، افصل الشاحن وأوقف استخدامه وراجع فنيًا مؤهلًا. غير كده، جرّب شاحن وكابل موثوقين من غير إدخال أدوات في المنفذ.\n\nهل المشكلة بتحصل مع شاحن وكابل تانيين؟'
    : 'These are system readings at the time of the check only; charge level or temperature cannot establish battery health or the cause of a charging problem. Unavailable readings do not indicate a fault.\n\nIf the phone is extremely hot or the battery is swollen, disconnect the charger, stop using it, and consult a qualified technician. Otherwise, try a known-good charger and cable without inserting tools into the port.\n\nDoes the problem also occur with another charger and cable?';
  return lang === 'ar'
    ? 'دي قراءات النظام وقت الفحص فقط. قراءة الحرارة أو مستوى الشحن وحدها ما تثبتش سلامة البطارية، وما تحددش سبب السخونة أو أي قطعة تالفة. القراءات غير المتاحة مش دليل على عطل.\n\nلو الجهاز سخن بشكل شديد أو البطارية منتفخة، افصل الشاحن وأوقف استخدامه وراجع فنيًا مؤهلًا. غير كده، راجع استهلاك التطبيقات من إعدادات البطارية من غير حذف أو إيقاف أي تطبيق قبل التأكد منه.\n\nهل السخونة بتحصل أثناء الشحن ولا والجهاز مش متوصل بالشاحن؟'
    : 'These are system readings at the time of the check only. Temperature or charge level alone cannot establish battery health, the cause of heat, or a failed component. An unavailable reading is not evidence of a fault.\n\nIf the phone is extremely hot or the battery is swollen, disconnect the charger, stop using it, and consult a qualified technician. Otherwise, review app battery usage in settings without removing or stopping apps until you have identified them.\n\nDoes it get hot while charging or when disconnected from the charger?';
}
