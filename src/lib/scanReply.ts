import type { AppLanguage, FaultCategory } from '../types';

/** A conservative response to a scan, not a diagnosis or a claim that the source is healthy. */
export function scanReply(lang: AppLanguage, category: FaultCategory, fault = ''): string {
  const ar = lang === 'ar';
  const common = ar
    ? 'القراءات اللي ظهرت هي اللي النظام قدر يوفرها وقت الفحص فقط. مش بتأكد سلامة قطعة أو بتحدد سبب العطل، والقراءة غير المتاحة مش دليل على وجود عطل.'
    : 'The displayed readings are only what the system provided at the time of the check. They do not establish component health or the cause of a fault, and an unavailable reading is not evidence of a fault.';
  let next: string;
  if (category === 'الشبكة والإشارة') {
    next = ar
      ? 'حالة الاتصال وتحقق الإنترنت من أندرويد لا يقيسان قوة إشارة الشريحة ولا يثبتان سلامتها.\n\nهل المشكلة في الواي فاي ولا بيانات الهاتف ولا المكالمات؟'
      : 'Android connection and internet validation status do not measure cellular signal strength or establish SIM health.\n\nIs the issue with Wi-Fi, mobile data, or calls?';
  } else if (category === 'الكاميرا') {
    next = ar
      ? 'فتح مصدر الكاميرا بإذن المستخدم لا يثبت جودة الصورة أو سلامة الكاميرا.\n\nالمشكلة بتحصل في الكاميرا الأمامية ولا الخلفية؟'
      : 'Opening the camera with permission does not establish image quality or camera health.\n\nDoes the issue affect the front or rear camera?';
  } else if (category === 'الصوت') {
    next = ar
      ? 'فتح الميكروفون بإذن المستخدم لا يثبت جودة التسجيل أو سلامة الميكروفون.\n\nالمشكلة في التسجيل ولا المكالمات ولا الاتنين؟'
      : 'Opening the microphone with permission does not establish recording quality or microphone health.\n\nDoes the issue happen during recordings, calls, or both?';
  } else if (category === 'الأزرار والحساسات') {
    next = ar
      ? 'وصول بيانات الحركة أو نجاح التحقق الحيوي لا يثبت سلامة كل الحساسات أو الأزرار.\n\nإيه الزرار أو الحساس اللي المشكلة بتظهر فيه؟'
      : 'Receiving motion data or completing biometric authentication does not establish the health of every sensor or button.\n\nWhich button or sensor is affected?';
  } else if (category === 'الأداء والسخونة' || /سخن|سخون|heat|hot/i.test(fault)) {
    next = ar
      ? 'درجة حرارة البطارية ومستواها وحدهما لا يثبتان سلامتها ولا يستبعدانها كسبب للسخونة. لو الجهاز سخن بشكل شديد أو البطارية منتفخة، افصل الشاحن وأوقف استخدامه وراجع فنيًا مؤهلًا.\n\nهل السخونة بتحصل أثناء الشحن ولا والجهاز مش متوصل بالشاحن؟'
      : 'Battery temperature and level alone do not establish its health or rule it out as a cause of heat. If the phone is extremely hot or the battery is swollen, disconnect the charger, stop using it, and consult a qualified technician.\n\nDoes it get hot while charging or when disconnected from the charger?';
  } else if (category === 'البطارية والشحن') {
    next = ar
      ? 'مستوى البطارية وحرارتها وحدهما لا يثبتان سلامتها ولا يحددان سبب مشكلة الشحن. لو الجهاز سخن بشكل شديد أو البطارية منتفخة، افصل الشاحن وأوقف استخدامه وراجع فنيًا مؤهلًا.\n\nهل المشكلة بتحصل مع شاحن وكابل تانيين موثوقين؟'
      : 'Battery level and temperature alone do not establish its health or the cause of a charging issue. If the phone is extremely hot or the battery is swollen, disconnect the charger, stop using it, and consult a qualified technician.\n\nDoes the problem also occur with another known-good charger and cable?';
  } else {
    next = ar
      ? 'الفحص المتاح لا يشمل كل أجزاء الجهاز، ومش معناه إن أي قطعة سليمة أو تالفة.\n\nإيه اللي لاحظته عند حدوث المشكلة؟'
      : 'The available check does not cover every part of the phone and does not establish that a component is healthy or faulty.\n\nWhat did you notice when the problem occurred?';
  }
  return `${common}\n\n${next}`;
}
