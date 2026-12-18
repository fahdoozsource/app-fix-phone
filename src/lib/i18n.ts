import type { AppLanguage, FaultCategory } from '../types';

export interface FaultLocalization {
  label: string;
  summary: string;
  presets: string[];
}

export const FAULT_I18N: Record<AppLanguage, Record<FaultCategory, FaultLocalization>> = {
  ar: {
    'Power & Charging': {
      label: 'الطاقة ومنفذ الشحن',
      summary: 'توقف الشحن، رخاوة الكيبل، تنبيه الرطوبة، سحب تيار صفري',
      presets: [
        'الهاتف لا يشحن أو يشحن فقط عند تحريك الكيبل بزاوية محددة',
        'ظهور تنبيه وجود رطوبة في منفذ USB-C بشكل مستمر رغم جفافه',
        'تظهر علامة الشحن ولكن نسبة البطارية ثابتة لا ترتفع',
        'الموبايل بيفصل وفيه شحن',
        'مش بيشحن',
        'الشحن بطيء',
        'الشحن بيفصل ويوصل',
        'الشاحن أو المنفذ فيه مشكلة',
        'الشحن السريع مش شغال',
        'رسالة رطوبة في منفذ الشحن',
        'نزلت عليه مية أو سوائل',
        'ظهرت رطوبة جوه الكاميرا',
        'ظهرت رطوبة تحت الشاشة',
      ],
    },
    'Battery & Thermal': {
      label: 'البطارية والحرارة',
      summary: 'استنزاف سريع، انطفاء مفاجئ عند 30%، سخونة الإطار، انتفاخ',
      presets: [
        'ينطفئ الهاتف فجأة عند وصول البطارية إلى 25-35%',
        'الشحن السريع يتوقف وتظهر حرارة مرتفعة قرب الإطار العلوي',
        'تفريغ سريع للبطارية أثناء وضع السكون وإطفاء الشاشة',
        'البطارية بتخلص بسرعة',
        'النسبة بتعلى أو بتنقص فجأة',
        'بيفصل ولما يفتح النسبة تبقى أعلى أو أقل',
        'النسبة ثابتة وبعدين تقع مرة واحدة',
        'البطارية بتسخن وقت الشحن',
        'البطارية منفوخة',
        'الجهاز بيسخن',
        'سخونة من غير سبب أو استخدام',
      ],
    },
    'Display & Touch': {
      label: 'الشاشة واللمس',
      summary: 'شاشة سوداء، لمس عشوائي، شريط لمس ميت، وميض',
      presets: [
        'الشاشة سوداء بعد سقوط الهاتف مع استمرار رنين المكالمات والاهتزاز',
        'وجود شريط عمودي أو أفقي لا يستجيب للمس في الشاشة',
        'وميض أو خطوط خضراء تظهر عند خفض السطوع',
        'اللمس مش بيستجيب أحيانًا',
        'اللمس بيتحرك لوحده',
        'الشاشة بتطفي وتنوّر لوحدها أو بتترعش',
        'السطوع بيتغير لوحده',
        'خطوط خضرا أو وردي في الشاشة',
        'الشاشة بيضا أو خضرا بالكامل',
        'مفيش إضاءة في الشاشة',
        'مشكلة في المفصلة أو الشاشة القابلة للطي',
      ],
    },
    'Audio & Mic': {
      label: 'الصوت والميكروفون',
      summary: 'صوت مكتوم بالمكالمات، خشخشة السماعة، تعطل المايك',
      presets: [
        'الطرف الآخر لا يسمعني في المكالمات إلا عند تفعيل مكبر الصوت',
        'السماعة السفلية تصدر صوتاً ضعيفاً أو مشوشاً مع خشخشة',
        'انقطاع صوت سماعة الأذن العلوية أثناء المكالمات',
        'السماعة الخارجية واطية أو بتقطع',
        'مش سامع المتصل (سماعة الأذن)',
        'سماعة الأذن صوتها واطي أو وش',
        'الطرف التاني مش بيسمعني (المايك)',
        'الصوت مشوش',
        'الهيدفون مش بيشتغل',
      ],
    },
    'Camera & Sensors': {
      label: 'الكاميرا والمستشعرات',
      summary: 'عدم التركيز، شاشة سوداء بالكاميرا، اهتزاز العدسة، Face ID',
      presets: [
        'الكاميرا الخلفية تفتح بشاشة سوداء أو يغلق التطبيق فوراً',
        'العدسة الرئيسية لا تضبط التركيز وتصدر صوت طقطقة مستمر',
        'مستشعر التقارب لا يطفئ الشاشة عند وضع الهاتف على الأذن',
        'الكاميرا الخلفية مش بتفتح',
        'الكاميرا الأمامية مش بتفتح',
        'الصورة مش واضحة',
        'فيه بقعة في الصورة',
        'الكاميرا بتهنج أو بتقفل',
        'الفلاش مش شغال',
        'الفوكس مش بيثبت',
        'زرار الباور',
        'زرار الصوت',
        'البصمة',
        'الاهتزاز',
        'حساس المكالمات',
        'حساس دوران الشاشة',
        'حساس الإضاءة',
      ],
    },
    'Network & Connectivity': {
      label: 'الشبكة والاتصال',
      summary: 'لا توجد خدمة، Wi-Fi باهت، ضعف إشارة 5G، تقطع البلوتوث',
      presets: [
        'ظهور جاري البحث أو لا توجد خدمة رغم تركيب شريحة فعالة',
        'زر الواي فاي والبلوتوث رمادي ولا يمكن تفعيله',
        'ضعف شديد في تغطية الشبكة داخل المباني بعد صيانة سابقة',
        'الواي فاي مش بيتصل',
        'الواي فاي بيفصل',
        'البلوتوث مش بيشتغل',
        'البلوتوث مش بيلقط',
        'الشريحة مش بتتقرأ',
        'الشبكة ضعيفة دايمًا',
        'الإنترنت ضعيف أو بيفصل',
        'المكالمات بتفصل لوحدها',
      ],
    },
    'Boot & Firmware': {
      label: 'الإقلاع والنظام',
      summary: 'توقف على الشعار، إعادة تشغيل متكررة، وضع الاسترداد',
      presets: [
        'الهاتف عالق في حلقة إقلاع متكررة على شعار الشركة',
        'إعادة تشغيل تلقائية كل 3 دقائق بسبب خطأ في المعالج أو الذاكرة',
        'توقف الجهاز في وضع الاسترداد بعد تحديث النظام',
        'الجهاز بطيء أو بيهنج',
        'بيعمل ريستارت لوحده',
        'التطبيقات بتقفل',
        'الذاكرة ممتلئة',
        'مشكلة ظهرت بعد التحديث',
        'مش بيفتح',
        'معلق على اللوجو',
        'ريستارت متكرر',
        'الشاشة سودا والجهاز شغال',
        'مشكلة بعد تغيير قطعة معينة',
      ],
    },
    'Other': {
      label: 'أعطال أخرى وأسئلة',
      summary: 'ميزة مش عارف أشغّلها، رسالة خطأ، عيب غير مصنّف',
      presets: [
        'نقل البيانات',
        'النسخ الاحتياطي',
        'تغيير الرنة',
        'مشاركة الإنترنت',
        'تسجيل الشاشة',
        'وضع الطوارئ',
        'حاجة تانية (هكتبها في الوصف)',
        'رسالة خطأ على الشاشة',
        'رسالة قطعة غير معروفة',
        'الشبكة أو الصوت فصلوا بعد وقعة',
        'عيب آخر (هكتبه في الوصف)',
      ],
    },
  },
  en: {
    'Power & Charging': {
      label: 'Power & Charging',
      summary: 'Dead port, loose cable, moisture alert, zero amp draw',
      presets: [
        'Phone does not charge or cable only works at an angle',
        'Moisture detected warning stuck on USB-C port',
        'Shows charging icon but battery percentage stays flat',
        'Phone shuts down while it still has charge',
        'Does not charge',
        'Charging is slow',
        'Charging keeps disconnecting and reconnecting',
        'Charger or charging port problem',
        'Fast charging does not work',
        'Moisture warning in the charging port',
        'Water or liquid got on it',
        'Moisture appeared inside the camera',
        'Moisture appeared under the screen',
      ],
    },
    'Battery & Thermal': {
      label: 'Battery & Thermal',
      summary: 'Rapid drain, shutdown at 30%, hot frame, swollen cell',
      presets: [
        'Shuts down suddenly around 25-35% battery',
        'Fast charging throttles and back glass gets hot',
        'Battery drains overnight while screen is off',
        'Battery drains fast',
        'Battery percentage jumps up or down suddenly',
        'Shuts down and the percentage differs when it turns on again',
        'Percentage stays flat then drops all at once',
        'Battery gets hot while charging',
        'Battery is swollen',
        'Phone overheats',
        'Heats up with no reason or use',
      ],
    },
    'Display & Touch': {
      label: 'Display & Touch',
      summary: 'Black screen, ghost touch, dead touch strip, flicker',
      presets: [
        'Black screen after drop while calls and haptics still work',
        'Touchscreen has an unresponsive vertical or horizontal strip',
        'Green tint or flickering lines at low brightness',
        'Touch sometimes does not respond',
        'Touch moves by itself (ghost touch)',
        'Screen turns off and on by itself or flickers',
        'Brightness changes by itself',
        'Green or pink lines on the screen',
        'Screen is fully white or green',
        'No backlight on the screen',
        'Hinge or foldable screen problem',
      ],
    },
    'Audio & Mic': {
      label: 'Audio & Mic',
      summary: 'Muffled calls, distorted speaker, dead voice memo',
      presets: [
        'Callers cannot hear me unless speakerphone is on',
        'Bottom loudspeaker sounds crackling or very quiet',
        'Earpiece audio drops out during calls',
        'Loudspeaker is quiet or crackling',
        'Cannot hear the caller (earpiece)',
        'Earpiece is quiet or noisy',
        'The other person cannot hear me (microphone)',
        'Sound is distorted',
        'Headphones do not work',
      ],
    },
    'Camera & Sensors': {
      label: 'Camera & Sensors',
      summary: 'Blurry focus, black viewfinder, OIS rattle, Face ID',
      presets: [
        'Rear camera stays black or crashes camera app',
        'Main lens fails to focus and clicks continuously',
        'Proximity sensor fails to turn off screen on calls',
        'Rear camera does not open',
        'Front camera does not open',
        'Photos are not clear',
        'There is a spot in the photos',
        'Camera freezes or closes',
        'Flash does not work',
        'Focus will not lock',
        'Power button',
        'Volume button',
        'Fingerprint sensor',
        'Vibration',
        'Proximity sensor during calls',
        'Screen rotation sensor',
        'Light sensor',
      ],
    },
    'Network & Connectivity': {
      label: 'Network & Connectivity',
      summary: 'No SIM, greyed Wi-Fi, weak 5G signal, Bluetooth drop',
      presets: [
        'No Service or Searching stuck with active SIM inserted',
        'Wi-Fi and Bluetooth toggle is greyed out',
        'Cellular signal drops indoors after screen repair',
        'Wi-Fi will not connect',
        'Wi-Fi keeps disconnecting',
        'Bluetooth does not work',
        'Bluetooth does not find devices',
        'SIM card is not detected',
        'Signal is always weak',
        'Mobile internet is weak or drops',
        'Calls drop by themselves',
      ],
    },
    'Boot & Firmware': {
      label: 'Boot & Firmware',
      summary: 'Bootloop on logo, recovery freeze, failed update',
      presets: [
        'Stuck in bootloop on manufacturer logo',
        'Reboots randomly every 3 minutes with kernel panic',
        'Stuck in recovery mode after OS update',
        'Phone is slow or freezes',
        'Restarts by itself',
        'Apps keep closing',
        'Storage is full',
        'Problem started after an update',
        'Will not turn on',
        'Stuck on the logo',
        'Repeated restarts',
        'Screen is black but the phone is on',
        'Problem after replacing a part',
      ],
    },
    'Other': {
      label: 'Other & How-to',
      summary: 'A feature you cannot find, error messages, anything uncategorised',
      presets: [
        'Transferring data to a new phone',
        'Backing up my data',
        'Changing the ringtone',
        'Sharing internet (hotspot)',
        'Recording the screen',
        'Emergency mode',
        'Something else (I will describe it)',
        'Error message on the screen',
        'Unknown part message',
        'Network or sound stopped after a drop',
        'Another fault (I will describe it)',
      ],
    },
  },
};

export interface UIStrings {
  nav: {
    intake: string;
    diagnose: string;
    results: string;
    memory: string;
    signIn: string;
    account: string;
    langToggleAria: string;
  };
  update: {
    title: string;
    subtitle: (current: string, latest: string) => string;
    updateNow: string;
    dismiss: string;
    upToDate: (ver: string) => string;
  };
  home: {
    stepKicker: string;
    heroTitle: string;
    heroDesc: string;
    brandLabel: string;
    manufacturersCount: (n: number) => string;
    modelLabel: string;
    customModelOption: string;
    customModelPlaceholder: string;
    faultSubsystemLabel: string;
    specifyFaultLabel: string;
    presetHint: string;
    faultPlaceholder: (brand: string, model: string) => string;
    startAgentBtn: string;
    workbenchTitle: string;
    workbenchSubtitle: string;
    feature1Title: string;
    feature1Desc: string;
    feature2Title: string;
    feature2Desc: string;
    memoryPoolTitle: string;
    browsePlaybooks: string;
    resolvedCasesLabel: string;
    brandMatchesLabel: (brand: string) => string;
    memoryPoolFooter: string;
  };
  diagnose: {
    changeDevice: string;
    suspectedModule: string;
    confidenceLabel: (n: number) => string;
    groundedNotice: (n: number) => string;
    agentName: string;
    userName: string;
    analyzing: string;
    inputPlaceholder: string;
    sendAria: string;
    compilingPlan: string;
    viewPlanReady: string;
    skipToPlan: string;
    runRealScan: string;
    chatEnded: string;
    newDiagnosisBtn: string;
  };
  liveScan: {
    title: string;
    subtitle: string;
    startBtn: string;
    rerunBtn: string;
    scanningBtn: string;
    lastScan: string;
    powerSource: string;
    acCharging: string;
    batteryPower: string;
    osRestricted: string;
    notScannedTitle: string;
    notScannedDesc: string;
    liveSensorSource: string;
    calculatedSource: string;
    permissionSource: string;
    fpConsentTitle: string;
    fpConsentDesc: string;
    fpAllow: string;
    fpSkip: string;
  };
  results: {
    backToTriage: string;
    matchConfidence: (n: number) => string;
    safetyNoticeTitle: string;
    stepsTitle: string;
    stepsSubtitle: string;
    completedCounter: (done: number, total: number) => string;
    percentDone: (pct: number) => string;
    toolPrefix: string;
    checkPrefix: string;
    feedbackTitle: string;
    feedbackDesc: (brand: string, model: string) => string;
    resolvedBtn: string;
    notResolvedBtn: string;
    savedTitle: string;
    syncFirestoreBtn: string;
    syncedFirestoreNote: string;
    startAnotherBtn: string;
    notResolvedTitle: string;
    refineBtn: string;
    telemetrySnapshotTitle: string;
    batteryHealthLabel: string;
    chargingCurrentLabel: string;
    micCameraLabel: string;
    noScanSnapshot: string;
  };
  knowledge: {
    title: string;
    subtitle: string;
    playbooksCount: (n: number) => string;
    searchPlaceholder: string;
    allBrands: string;
    emptyFilter: string;
    resolvedCount: (n: number) => string;
    unresolvedCount: (n: number) => string;
    symptomPrefix: string;
    verifiedStepsCount: (n: number) => string;
    sourceLabel: string;
    sourceFirestore: string;
    sourceCommunity: string;
    sourceBaseline: string;
    diagnoseSimilarBtn: string;
    cloudLogTitle: string;
    signedInAs: string;
    signOutBtn: string;
    signInDesc: string;
    signInGoogleBtn: string;
    recentSessionsTitle: string;
    sessionsTotal: (n: number) => string;
    noSessions: string;
    outcomeResolved: string;
    outcomeNotResolved: string;
    outcomeInProgress: string;
    stepsProgress: (done: number, total: number) => string;
    appVersionLabel: string;
  };
  errorBoundary: {
    title: string;
    recoverBtn: string;
  };
}

export const UI_STRINGS: Record<AppLanguage, UIStrings> = {
  ar: {
    nav: {
      intake: 'الجهاز',
      diagnose: 'التشخيص',
      results: 'الإصلاح',
      memory: 'الذاكرة',
      signIn: 'دخول Google',
      account: 'حسابي',
      langToggleAria: 'التبديل إلى اللغة الإنجليزية',
    },
    update: {
      title: 'تحديث جديد متاح لتطبيق DooZ FIX PHONE',
      subtitle: (current, latest) => `الإصدار الحالي v${current} · الإصدار الجديد v${latest}`,
      updateNow: 'تحديث الآن',
      dismiss: 'لاحقاً',
      upToDate: (ver) => `الإصدار v${ver} محدث بالكامل`,
    },
    home: {
      stepKicker: 'الخطوة 1 من 3 · تحديد الجهاز والعطل',
      heroTitle: 'تشخيص دقيق لأعطال الهواتف بخبرة ميدانية موثقة',
      heroDesc:
        'اختر الشركة المصنعة والطراز وحدد العطل. يقوم الوكيل الذكي بتضييق الاحتمالات عبر أسئلة دقيقة وقراءات العتاد المباشرة بالاعتماد على الإصلاحات الناجحة السابقة.',
      brandLabel: '1. شركة الهاتف',
      manufacturersCount: (n) => `${n} شركات`,
      modelLabel: '2. طراز الهاتف',
      customModelOption: 'أخرى / إدخال طراز مخصص',
      customModelPlaceholder: 'أدخل الطراز الدقيق (مثال: ROG Phone 8 أو Nothing Phone 2)',
      faultSubsystemLabel: '3. منظومة العطل',
      specifyFaultLabel: '4. وصف العطل بدقة',
      presetHint: 'اختر وصفاً سريعاً أو اكتب التفاصيل',
      faultPlaceholder: (brand, model) =>
        `صف الأعراض الدقيقة لجهاز ${brand} ${model} (مثال: ينقطع الشحن عند تحريك الكيبل، شاشة سوداء بعد السقوط)...`,
      startAgentBtn: 'بدء التشخيص التفاعلي',
      workbenchTitle: 'آلية عزل الأعطال في DooZ FIX PHONE',
      workbenchSubtitle: 'مدعوم بذاكرة الإصلاحات المحلولة · بدون نصائح تقليدية مكررة',
      feature1Title: 'أسئلة فحص موجهة خطوة بخطوة',
      feature1Desc: 'تعزل الخلل بين منفذ الشحن أو شريط التوصيل أو دائرة الطاقة PMIC خلال 2 إلى 3 إجابات.',
      feature2Title: 'فحص العتاد والمستشعرات المباشر',
      feature2Desc:
        'يطلب صلاحيات الجهاز لقراءة صحة البطارية، تيار الشحن (mA)، الميكروفون، الكاميرا ومستشعرات الحركة.',
      memoryPoolTitle: 'ذاكرة الإصلاحات المعتمدة',
      browsePlaybooks: 'استعراض السجل',
      resolvedCasesLabel: 'حالات تم حلها',
      brandMatchesLabel: (brand) => `تطابقات ${brand}`,
      memoryPoolFooter:
        'كل إصلاح يتم تأكيده بزر «تم الحل» يُحفظ مباشرة في قاعدة بيانات Firestore لتدريب الوكيل للمستخدمين مستقبلاً.',
    },
    diagnose: {
      changeDevice: 'تغيير الجهاز',
      suspectedModule: 'المكوّن المشتبه به',
      confidenceLabel: (n) => `نسبة الثقة ${n}%`,
      groundedNotice: (n) =>
        `تم الاستناد إلى ${n} حالة إصلاح محلولة مسبقاً في ذاكرة DooZ لتوجيه أسئلة التشخيص.`,
      agentName: 'خبير التشخيص DooZ',
      userName: 'أنت',
      analyzing: 'جارٍ تحليل الأعراض ومطابقة ذاكرة الإصلاحات...',
      inputPlaceholder: 'اكتب ملاحظتك الفنية (مثال: الكيبل يتحرك بسهولة، تيار الشحن 0 mA)...',
      sendAria: 'إرسال الإجابة',
      compilingPlan: 'جارٍ تجهيز خطة الإصلاح...',
      viewPlanReady: 'عرض خطوات الإصلاح التفاعلية',
      skipToPlan: 'الانتقال مباشرة إلى خطة الإصلاح',
      runRealScan: 'فحص الجهاز فعليًا وإرسال النتيجة للفني',
      chatEnded: 'انتهت المحادثة. ابدأ تشخيصًا جديدًا لو محتاج.',
      newDiagnosisBtn: 'تشخيص جديد',
    },
    liveScan: {
      title: 'فحص العتاد المباشر',
      subtitle: 'يطلب أذونات البطارية والميكروفون والكاميرا والحركة لاستخراج قراءات الجهاز.',
      startBtn: 'بدء الفحص المباشر',
      rerunBtn: 'إعادة الفحص المباشر',
      scanningBtn: 'جارٍ فحص العتاد...',
      lastScan: 'آخر فحص:',
      powerSource: 'حالة الطاقة:',
      acCharging: 'شحن متصل',
      batteryPower: 'على البطارية',
      osRestricted: 'مقيد من النظام',
      notScannedTitle: 'لم يتم إجراء الفحص المباشر للعتاد بعد',
      notScannedDesc:
        'اضغط «بدء الفحص المباشر» لطلب الصلاحيات وقياس صحة البطارية وتيار الشحن (mA) وحساس الصوت والكاميرا وإرسالها للوكيل.',
      liveSensorSource: 'حساس مباشر',
      calculatedSource: 'محسوب',
      permissionSource: 'صلاحية',
      fpConsentTitle: 'نختبر حساس البصمة؟',
      fpConsentDesc: 'هتظهر شاشة البصمة بتاعة النظام، حط صباعك على الحساس. التطبيق مبيشوفش بصمتك ولا بيخزّنها، بياخد بس نتيجة الاختبار (اشتغل ولا لأ).',
      fpAllow: 'اسمح واختبر',
      fpSkip: 'تخطي',
    },
    results: {
      backToTriage: 'العودة إلى محادثة التشخيص',
      matchConfidence: (n) => `دقة التطابق ${n}%`,
      safetyNoticeTitle: 'تنبيه السلامة الحرج',
      stepsTitle: 'خطوات الإصلاح التفاعلية',
      stepsSubtitle: 'اضغط على كل خطوة لتأكيد إنجازها أثناء العمل على الجهاز.',
      completedCounter: (done, total) => `تم إنجاز ${done} من ${total} خطوات`,
      percentDone: (pct) => `مكتمل ${pct}%`,
      toolPrefix: 'الأداة:',
      checkPrefix: 'التحقق:',
      feedbackTitle: 'تقييم نتيجة الإصلاح',
      feedbackDesc: (brand, model) =>
        `تساعد نتيجتك في تدريب نظام DooZ FIX PHONE لحالات ${brand} ${model} القادمة في قاعدة البيانات.`,
      resolvedBtn: 'تم الحل',
      notResolvedBtn: 'لم يتم الحل',
      savedTitle: 'تم حفظ الإصلاح بنجاح',
      syncFirestoreBtn: 'سجّل الدخول بحساب Google لمزامنة الإصلاح في Firestore',
      syncedFirestoreNote: 'تم الحفظ في ذاكرة الخادم وقاعدة بيانات Firebase Firestore.',
      startAnotherBtn: 'بدء تشخيص جهاز جديد',
      notResolvedTitle: 'تم تسجيل الحالة كغير محلولة',
      refineBtn: 'متابعة الفحص وتضييق السبب',
      telemetrySnapshotTitle: 'ملخص قراءات الجهاز',
      batteryHealthLabel: 'صحة البطارية',
      chargingCurrentLabel: 'تيار الشحن',
      micCameraLabel: 'الميكروفون / الكاميرا',
      noScanSnapshot: 'لم يتم إرفاق فحص عتاد مباشر لهذه الجلسة. يمكنك العودة لإجراء الفحص في أي وقت.',
    },
    knowledge: {
      title: 'ذاكرة الإصلاحات المدربة',
      subtitle: 'إصلاحات مؤكدة ومخزنة في Firebase Firestore لتدريب الوكيل التشخيصي وتفادي الردود العامة.',
      playbooksCount: (n) => `${n} دليل موثق`,
      searchPlaceholder: 'ابحث بالطراز أو العطل أو المكوّن (مثل: Tristar، Pixel، USB-C)...',
      allBrands: 'الكل',
      emptyFilter: 'لا توجد إصلاحات مطابقة لخيارات البحث الحالية.',
      resolvedCount: (n) => `${n} مرة تم الحل`,
      unresolvedCount: (n) => `${n} لم تحل`,
      symptomPrefix: 'العَرَض:',
      verifiedStepsCount: (n) => `الخطوات المعتمدة (${n})`,
      sourceLabel: 'المصدر:',
      sourceFirestore: 'مزامن عبر Firestore',
      sourceCommunity: 'مؤكد من المستخدمين',
      sourceBaseline: 'مرجع فني معتمد',
      diagnoseSimilarBtn: 'تشخيص عطل مشابه',
      cloudLogTitle: 'المزامنة السحابية عبر Firestore',
      signedInAs: 'مسجل الدخول باسم',
      signOutBtn: 'تسجيل الخروج',
      signInDesc: 'سجّل الدخول بحساب Google لحفظ جلسات الصيانة الخاصة بك ومزامنة الإصلاحات المحلولة في Firestore.',
      signInGoogleBtn: 'تسجيل الدخول بحساب Google',
      recentSessionsTitle: 'جلساتك الأخيرة',
      sessionsTotal: (n) => `${n} جلسة`,
      noSessions: 'لا توجد جلسات مسجلة بعد. أكمل فحصاً وأنت مسجل الدخول ليظهر هنا.',
      outcomeResolved: 'تم الحل',
      outcomeNotResolved: 'لم يتم الحل',
      outcomeInProgress: 'قيد التنفيذ',
      stepsProgress: (done, total) => `${done} / ${total} خطوة`,
      appVersionLabel: 'إصدار التطبيق',
    },
    errorBoundary: {
      title: 'توقفت الجلسة بشكل غير متوقع',
      recoverBtn: 'العودة إلى لوحة الفحص',
    },
  },
  en: {
    nav: {
      intake: 'Intake',
      diagnose: 'Diagnose',
      results: 'Repair',
      memory: 'Memory',
      signIn: 'Sign In',
      account: 'Account',
      langToggleAria: 'Switch language to Arabic',
    },
    update: {
      title: 'New DooZ FIX PHONE update available',
      subtitle: (current, latest) => `Installed v${current} · Latest v${latest}`,
      updateNow: 'Update Now',
      dismiss: 'Later',
      upToDate: (ver) => `Version v${ver} is up to date`,
    },
    home: {
      stepKicker: 'Step 1 of 3 · Device & Symptom Intake',
      heroTitle: 'Diagnose smartphone faults with field-verified precision',
      heroDesc:
        'Select your phone brand, model, and fault. DooZ narrows down the exact component failure using targeted triage questions, live hardware telemetry, and saved resolved repairs.',
      brandLabel: '1. Phone Brand',
      manufacturersCount: (n) => `${n} brands`,
      modelLabel: '2. Phone Model',
      customModelOption: 'Other / Enter Custom Model',
      customModelPlaceholder: 'Enter exact model (e.g. ROG Phone 8, Nothing Phone 2)',
      faultSubsystemLabel: '3. Fault Subsystem',
      specifyFaultLabel: '4. Specify the Fault',
      presetHint: 'Tap a preset or describe symptoms',
      faultPlaceholder: (brand, model) =>
        `Describe exact symptoms for ${brand} ${model} (e.g. drops charge when cable wiggles, black screen after drop)...`,
      startAgentBtn: 'Start Diagnostic Agent',
      workbenchTitle: 'How DooZ FIX PHONE isolates faults',
      workbenchSubtitle: 'Trained on resolved field repairs · Zero generic reset advice',
      feature1Title: 'Targeted Triage Questions',
      feature1Desc: 'Isolates port, flex cable, PMIC, or display failures in 2 to 3 answers.',
      feature2Title: 'Live Hardware Telemetry Scan',
      feature2Desc:
        'Requests device permissions to read battery health, charging current (mA), microphone, camera ISP, and IMU sensors.',
      memoryPoolTitle: 'Repair Memory Training Pool',
      browsePlaybooks: 'Browse Playbooks',
      resolvedCasesLabel: 'Resolved Cases',
      brandMatchesLabel: (brand) => `Matches for ${brand}`,
      memoryPoolFooter:
        'Every fix marked Resolved is saved to Firebase Firestore and server memory to train future diagnostic sessions.',
    },
    diagnose: {
      changeDevice: 'Change Device',
      suspectedModule: 'Suspected Module',
      confidenceLabel: (n) => `${n}% confidence`,
      groundedNotice: (n) =>
        `Grounded in ${n} verified resolved case${n > 1 ? 's' : ''} from Repair Memory to guide triage.`,
      agentName: 'DooZ Diagnostic Agent',
      userName: 'You',
      analyzing: 'Analyzing symptom & repair memory...',
      inputPlaceholder: 'Describe observation (e.g. cable feels loose, 0 mA draw)...',
      sendAria: 'Send diagnostic answer',
      compilingPlan: 'Compiling Repair Playbook...',
      viewPlanReady: 'View Interactive Repair Steps',
      skipToPlan: 'Skip Ahead to Repair Plan',
      runRealScan: 'Scan this device and send results to the technician',
      chatEnded: 'The conversation has ended. Start a new diagnosis if you need to.',
      newDiagnosisBtn: 'New diagnosis',
    },
    liveScan: {
      title: 'Live Hardware Telemetry',
      subtitle: 'Requests battery, microphone, camera, and IMU permissions for automated readings.',
      startBtn: 'Start Live Diagnostic',
      rerunBtn: 'Re-run Live Diagnostic',
      scanningBtn: 'Scanning Hardware...',
      lastScan: 'Last scan:',
      powerSource: 'Power:',
      acCharging: 'AC Charging',
      batteryPower: 'Battery',
      osRestricted: 'OS Restricted',
      notScannedTitle: 'Hardware Telemetry Not Scanned Yet',
      notScannedDesc:
        'Tap Start Live Diagnostic to request permissions and sample battery health, charging current (mA), audio dBFS, camera ISP, and motion sensors.',
      liveSensorSource: 'Live Sensor',
      calculatedSource: 'Calculated',
      permissionSource: 'Permission',
      fpConsentTitle: 'Test the fingerprint sensor?',
      fpConsentDesc: 'The system fingerprint screen will appear; place your finger on the sensor. The app never sees or stores your fingerprint, it only gets the test result (worked or not).',
      fpAllow: 'Allow and test',
      fpSkip: 'Skip',
    },
    results: {
      backToTriage: 'Back to Diagnostic Chat',
      matchConfidence: (n) => `${n}% match confidence`,
      safetyNoticeTitle: 'Amber Safety Notice',
      stepsTitle: 'Interactive Repair Procedure',
      stepsSubtitle: 'Tap each step as you complete it on the device.',
      completedCounter: (done, total) => `Completed ${done} of ${total} steps`,
      percentDone: (pct) => `${pct}% done`,
      toolPrefix: 'Tool:',
      checkPrefix: 'Check:',
      feedbackTitle: 'Repair Outcome Feedback',
      feedbackDesc: (brand, model) =>
        `Your outcome trains DooZ FIX PHONE in Firestore for future ${brand} ${model} diagnostics.`,
      resolvedBtn: 'Resolved',
      notResolvedBtn: 'Not Resolved',
      savedTitle: 'Saved as Resolved Fix',
      syncFirestoreBtn: 'Sign in with Google to sync to Firestore',
      syncedFirestoreNote: 'Saved to server repair memory and Firebase Firestore.',
      startAnotherBtn: 'Start Another Diagnostic',
      notResolvedTitle: 'Marked Not Resolved',
      refineBtn: 'Continue Triage & Refine',
      telemetrySnapshotTitle: 'Device Readings Snapshot',
      batteryHealthLabel: 'Battery Health',
      chargingCurrentLabel: 'Charging Current',
      micCameraLabel: 'Mic / Camera',
      noScanSnapshot: 'No live sensor scan was attached. Return to triage to run a live scan anytime.',
    },
    knowledge: {
      title: 'DooZ Trained Repair Memory',
      subtitle: 'Confirmed resolved repairs stored in Firebase Firestore to train future diagnostic sessions.',
      playbooksCount: (n) => `${n} playbooks stored`,
      searchPlaceholder: 'Filter by model, fault, or component (e.g. Tristar, Pixel, USB-C)...',
      allBrands: 'All',
      emptyFilter: 'No saved repair playbooks match that filter yet.',
      resolvedCount: (n) => `${n} resolved`,
      unresolvedCount: (n) => `${n} unresolved`,
      symptomPrefix: 'Symptom:',
      verifiedStepsCount: (n) => `Verified Steps (${n})`,
      sourceLabel: 'Source:',
      sourceFirestore: 'Firestore Synced',
      sourceCommunity: 'User Verified',
      sourceBaseline: 'Technician Baseline',
      diagnoseSimilarBtn: 'Diagnose Similar Fault',
      cloudLogTitle: 'Firestore Cloud Sync',
      signedInAs: 'Signed in as',
      signOutBtn: 'Sign Out',
      signInDesc: 'Sign in with Google to save personal repair sessions and sync verified fixes to Firestore.',
      signInGoogleBtn: 'Sign in with Google',
      recentSessionsTitle: 'Your Recent Sessions',
      sessionsTotal: (n) => `${n} total`,
      noSessions: 'No synced sessions yet. Complete a repair diagnosis while signed in to log it here.',
      outcomeResolved: 'Resolved',
      outcomeNotResolved: 'Not Resolved',
      outcomeInProgress: 'In Progress',
      stepsProgress: (done, total) => `${done}/${total} steps`,
      appVersionLabel: 'App Version',
    },
    errorBoundary: {
      title: 'Session Interrupted',
      recoverBtn: 'Return to Workbench',
    },
  },
};
