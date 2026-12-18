import type { AppLanguage, FingerprintProbeStatus, HardwareReading, LiveDiagnosticReport } from '../types';
import { DeviceHealth, nativeHealthAvailable, type NativeBattery } from './nativeHealth';

interface BatteryManagerLike {
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
  level: number;
}

interface NavigatorWithHardware extends Navigator {
  getBattery?: () => Promise<BatteryManagerLike>;
  deviceMemory?: number;
  connection?: {
    effectiveType?: string;
    downlink?: number;
    rtt?: number;
  };
}

interface DeviceMotionConstructorWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export type ScanStageCallback = (stageLabel: string, progress: number) => void;

export interface ScanOptions {
  // Called before the fingerprint test; the UI shows a clear permission question and resolves true/false.
  askFingerprintConsent?: () => Promise<boolean>;
}

async function probeMicrophone(): Promise<{
  status: 'verified' | 'denied' | 'unavailable';
  noiseFloorDb: number | null;
}> {
  if (!navigator.mediaDevices?.getUserMedia) {
    return { status: 'unavailable', noiseFloorDb: null };
  }
  let stream: MediaStream | null = null;
  let audioCtx: AudioContext | null = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) {
      return { status: 'verified', noiseFloorDb: null };
    }
    audioCtx = new AudioContextCtor();
    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);

    const data = new Uint8Array(analyser.frequencyBinCount);
    await new Promise((r) => setTimeout(r, 300));
    analyser.getByteTimeDomainData(data);

    let sumSq = 0;
    for (let i = 0; i < data.length; i++) {
      const normalized = (data[i] - 128) / 128;
      sumSq += normalized * normalized;
    }
    const rms = Math.sqrt(sumSq / data.length);
    const db = rms > 0.0001 ? Math.round(20 * Math.log10(rms)) : -72;
    return { status: 'verified', noiseFloorDb: db };
  } catch {
    return { status: 'denied', noiseFloorDb: null };
  } finally {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
    }
    if (audioCtx) {
      await audioCtx.close().catch(() => undefined);
    }
  }
}

async function probeCamera(): Promise<'verified' | 'denied' | 'unavailable'> {
  if (!navigator.mediaDevices?.getUserMedia) {
    return 'unavailable';
  }
  let stream: MediaStream | null = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: true });
    return stream.getVideoTracks().length > 0 ? 'verified' : 'unavailable';
  } catch {
    return 'denied';
  } finally {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
    }
  }
}

async function probeMotionSensors(): Promise<'verified' | 'denied' | 'unavailable'> {
  if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
    return 'unavailable';
  }
  const ctor = window.DeviceMotionEvent as unknown as DeviceMotionConstructorWithPermission;
  try {
    if (typeof ctor?.requestPermission === 'function') {
      const res = await ctor.requestPermission();
      if (res !== 'granted') return 'denied';
    }
  } catch {
    return 'denied';
  }

  return await new Promise((resolve) => {
    let settled = false;
    const onMotion = () => {
      if (settled) return;
      settled = true;
      window.removeEventListener('devicemotion', onMotion);
      resolve('verified');
    };
    window.addEventListener('devicemotion', onMotion, { once: true });
    setTimeout(() => {
      if (settled) return;
      settled = true;
      window.removeEventListener('devicemotion', onMotion);
      resolve('unavailable');
    }, 450);
  });
}

async function probeFingerprint(
  ar: boolean,
  ask?: () => Promise<boolean>,
): Promise<{ status: FingerprintProbeStatus; reading: HardwareReading }> {
  const label = ar ? 'حساس البصمة' : 'Fingerprint Sensor';
  const mk = (
    status: FingerprintProbeStatus,
    rs: HardwareReading['status'],
    value: string,
    detail: string,
  ) => ({
    status,
    reading: { id: 'fingerprint_probe', label, value, status: rs, source: 'Permission' as const, detail },
  });

  if (!nativeHealthAvailable()) {
    return mk(
      'unavailable',
      'unavailable',
      ar ? 'غير متاح' : 'Unavailable',
      ar ? 'اختبار البصمة متاح في تطبيق أندرويد بس' : 'The fingerprint test is available in the Android app only',
    );
  }
  let info;
  try {
    info = await DeviceHealth.getFingerprintStatus();
  } catch {
    return mk(
      'unavailable',
      'unavailable',
      ar ? 'غير متاح' : 'Unavailable',
      ar ? 'مقدرتش أقرا حالة حساس البصمة' : 'Could not read the fingerprint sensor state',
    );
  }
  if (!info.hasFingerprintFeature || info.status === 'no_hardware') {
    return mk(
      'no_hardware',
      'unavailable',
      ar ? 'مفيش حساس بصمة' : 'No fingerprint sensor',
      ar ? 'النظام بيقول إن الجهاز مفيهوش حساس بصمة' : 'The system reports no fingerprint sensor on this phone',
    );
  }
  if (info.status === 'not_enrolled') {
    return mk(
      'not_enrolled',
      'warning',
      ar ? 'مفيش بصمة مسجّلة' : 'No fingerprint enrolled',
      ar
        ? 'الحساس موجود. سجّل بصمة من إعدادات الأمان وأعد الفحص عشان نختبره'
        : 'The sensor exists. Enrol a fingerprint in Security settings, then scan again to test it',
    );
  }
  if (info.status === 'hw_unavailable') {
    return mk(
      'hw_unavailable',
      'warning',
      ar ? 'الحساس مش متاح للنظام' : 'Sensor unavailable to the system',
      ar
        ? 'النظام مش قادر يوصل للحساس دلوقتي. ممكن يكون عطل في الحساس أو فلاتته، وممكن يكون مؤقت'
        : 'The system cannot reach the sensor right now. It may be a sensor or flex-cable fault, or temporary',
    );
  }
  if (info.status !== 'ready') {
    return mk(
      'unavailable',
      'unavailable',
      ar ? 'غير متاح' : 'Unavailable',
      ar ? 'النظام مبيدعمش اختبار البصمة من التطبيقات' : 'The system does not support app fingerprint tests',
    );
  }

  const allowed = ask ? await ask() : false;
  if (!allowed) {
    return mk(
      'skipped',
      'unavailable',
      ar ? 'تم التخطي' : 'Skipped',
      ar ? 'اخترت متختبرش البصمة' : 'You chose not to test the fingerprint',
    );
  }

  let res;
  try {
    res = await DeviceHealth.testFingerprint({
      title: ar ? 'اختبار حساس البصمة' : 'Fingerprint sensor test',
      subtitle: ar ? 'حط صباعك على الحساس' : 'Place your finger on the sensor',
      cancelText: ar ? 'إلغاء' : 'Cancel',
    });
  } catch {
    return mk(
      'unavailable',
      'unavailable',
      ar ? 'غير متاح' : 'Unavailable',
      ar ? 'الاختبار ما اكتملش' : 'The test did not complete',
    );
  }
  switch (res.result) {
    case 'success':
      return mk('verified', 'normal', ar ? 'شغّال ✓' : 'Working ✓', ar ? 'الحساس قرأ البصمة وتعرّف عليها' : 'The sensor read and matched your fingerprint');
    case 'read_not_matched':
      return mk(
        'read_not_matched',
        'normal',
        ar ? 'بيقرأ الصباع' : 'Reads the finger',
        ar ? 'الحساس استجاب لكن البصمة ماطابقتش، يعني الحساس شغّال' : 'The sensor responded but the print did not match, so the sensor is working',
      );
    case 'timeout':
      return mk(
        'no_response',
        'warning',
        ar ? 'ما استجابش' : 'No response',
        ar
          ? 'الحساس ما قرأش الصباع في الوقت المحدد. ممكن يكون الحساس أو فلاتته فيهم مشكلة، أو الصباع مبلول/وسخ'
          : 'The sensor did not read the finger in time. The sensor or its cable may be faulty, or the finger is wet or dirty',
      );
    case 'hw_error':
      return mk(
        'hw_unavailable',
        'warning',
        ar ? 'عطل في الحساس' : 'Sensor error',
        ar ? 'النظام بلّغ إن الحساس مش شغّال' : 'The system reported that the sensor is not working',
      );
    case 'cancelled':
      return mk('skipped', 'unavailable', ar ? 'اتلغى' : 'Cancelled', ar ? 'الاختبار اتلغى قبل ما الحساس يقرا صباعك، فمقدرناش نحكم' : 'The test was cancelled before the sensor read your finger, so we cannot judge');
    case 'lockout':
      return mk('unavailable', 'warning', ar ? 'مقفول مؤقتًا' : 'Temporarily locked', ar ? 'اتعملت محاولات كتير، استنى شوية وجرّب تاني' : 'Too many attempts, wait a moment and try again');
    default:
      return mk('unavailable', 'unavailable', ar ? 'غير متاح' : 'Unavailable', ar ? 'الاختبار ما اكتملش' : 'The test did not complete');
  }
}

export async function runLiveHardwareScan(
  lang: AppLanguage,
  onStage?: ScanStageCallback,
  options: ScanOptions = {},
): Promise<LiveDiagnosticReport> {
  const ar = lang === 'ar';
  const nav = navigator as NavigatorWithHardware;
  const readings: HardwareReading[] = [];

  onStage?.(
    ar ? 'قراءة بيانات البطارية الحقيقية من النظام...' : 'Reading real battery data from the system...',
    18,
  );
  let batteryLevelPercent: number | null = null;
  let isCharging: boolean | null = null;
  let chargingCurrentMa: number | null = null;
  let chargingCurrentLabel = ar ? 'غير متاح' : 'Unavailable';
  let batteryHealthPercent: number | null = null;
  let batteryHealthLabel = ar ? 'غير متاحة' : 'Unavailable';
  let voltageEstimateMv: number | null = null;
  let batteryTempC: number | null = null;
  let batteryMeasuredBy: 'android' | 'browser' | 'none' = 'none';

  let native: NativeBattery | null = null;
  if (nativeHealthAvailable()) {
    try {
      native = await DeviceHealth.getBattery();
    } catch {
      native = null;
    }
  }

  const healthTxt = (h?: NativeBattery['healthState']) => {
    const m: Record<string, [string, string]> = {
      good: ['سليمة', 'Good'],
      overheat: ['سخونة زيادة', 'Overheating'],
      dead: ['تالفة', 'Dead'],
      over_voltage: ['جهد زائد', 'Over-voltage'],
      cold: ['باردة جدًا', 'Too cold'],
      failure: ['عطل غير محدد', 'Unspecified failure'],
      unknown: ['غير معروفة', 'Unknown'],
    };
    const v = m[h ?? 'unknown'] ?? m.unknown;
    return ar ? v[0] : v[1];
  };

  if (native) {
    batteryMeasuredBy = 'android';
    batteryLevelPercent = typeof native.levelPct === 'number' ? native.levelPct : null;
    isCharging =
      native.status === 'charging'
        ? true
        : native.status === 'discharging'
          ? false
          : native.plugged
            ? native.plugged !== 'none'
            : null;
    voltageEstimateMv = typeof native.voltageMv === 'number' ? native.voltageMv : null;
    batteryTempC = typeof native.tempC === 'number' ? native.tempC : null;

    if (typeof native.currentNowMa === 'number') {
      chargingCurrentMa = native.currentNowMa;
      chargingCurrentLabel = `${native.currentNowMa} mA${
        isCharging === null ? '' : isCharging ? (ar ? ' (شحن)' : ' (charging)') : ar ? ' (تفريغ)' : ' (discharging)'
      }`;
    }

    if (typeof native.healthPct === 'number') {
      batteryHealthPercent = native.healthPct;
      const full = native.fullCapacityMah;
      const design = native.designCapacityMah;
      if (native.healthMethod === 'os') {
        batteryHealthLabel = ar ? 'قراءة مباشرة من نظام أندرويد' : 'Read directly from Android';
      } else if (native.healthMethod === 'sysfs') {
        batteryHealthLabel = ar
          ? `السعة الفعلية ${full} mAh من ${design} mAh (قراءة النظام)`
          : `Actual capacity ${full} mAh of ${design} mAh (system reading)`;
      } else {
        batteryHealthLabel = ar
          ? `تقدير من عدّاد الشحن: ${full} mAh من ${design} mAh. للدقة جرّب والشحن بين 20% و90%.`
          : `Estimated from the charge counter: ${full} mAh of ${design} mAh. For accuracy try between 20% and 90%.`;
      }
    } else if (typeof native.fullCapacityMah === 'number') {
      batteryHealthLabel = ar
        ? `السعة الفعلية التقريبية ${native.fullCapacityMah} mAh (سعة المصنع غير معروفة، فمفيش نسبة)`
        : `Approx. actual capacity ${native.fullCapacityMah} mAh (factory capacity unknown, so no percentage)`;
    } else {
      batteryHealthLabel = ar
        ? 'الجهاز ده مش بيعرض سعة البطارية للتطبيقات'
        : 'This phone does not expose battery capacity to apps';
    }

    readings.push({
      id: 'battery_health',
      label: ar ? 'صحة البطارية' : 'Battery Health',
      value: batteryHealthPercent !== null ? `${batteryHealthPercent}%` : ar ? 'غير متاحة' : 'Unavailable',
      status:
        batteryHealthPercent === null ? 'unavailable' : batteryHealthPercent < 80 ? 'warning' : 'normal',
      source: 'Live Sensor',
      detail: batteryHealthLabel,
    });

    const tempHot = batteryTempC !== null && batteryTempC >= 45;
    const badState = native.healthState && native.healthState !== 'good' && native.healthState !== 'unknown';
    readings.push({
      id: 'battery_state',
      label: ar ? 'حالة البطارية' : 'Battery State',
      value: `${batteryLevelPercent !== null ? batteryLevelPercent + '%' : '-'}${
        batteryTempC !== null ? ` · ${batteryTempC}°C` : ''
      }`,
      status: batteryTempC !== null && batteryTempC >= 50 ? 'critical' : tempHot || badState ? 'warning' : 'normal',
      source: 'Live Sensor',
      detail:
        (voltageEstimateMv !== null ? `${ar ? 'الجهد' : 'Voltage'} ${voltageEstimateMv} mV · ` : '') +
        `${ar ? 'الحالة' : 'State'}: ${healthTxt(native.healthState)}` +
        (native.cycleCount ? ` · ${native.cycleCount} ${ar ? 'دورة شحن' : 'cycles'}` : ''),
    });

    readings.push({
      id: 'charging_current',
      label: ar ? 'تيار الشحن' : 'Charging Current',
      value: chargingCurrentMa !== null ? `${chargingCurrentMa} mA` : ar ? 'غير متاح' : 'Unavailable',
      status:
        chargingCurrentMa === null
          ? 'unavailable'
          : isCharging && chargingCurrentMa < 450
            ? 'warning'
            : 'normal',
      source: 'Live Sensor',
      detail:
        chargingCurrentMa === null
          ? ar
            ? 'الجهاز ده مش بيعرض التيار للتطبيقات'
            : 'This phone does not expose current to apps'
          : isCharging
            ? ar
              ? `دخل شحن نشط${native.plugged && native.plugged !== 'none' ? ` (${native.plugged})` : ''}`
              : `Active charging input${native.plugged && native.plugged !== 'none' ? ` (${native.plugged})` : ''}`
            : ar
              ? 'على البطارية (سحب التيار من الجهاز)'
              : 'On battery (current drawn by the phone)',
    });
  } else if (typeof nav.getBattery === 'function') {
    // Browser: only the level and charging flag are real. Health, voltage and current are NOT available, so we do not invent them.
    try {
      const bat = await nav.getBattery();
      batteryMeasuredBy = 'browser';
      batteryLevelPercent = Math.round(bat.level * 100);
      isCharging = bat.charging;
      readings.push(
        {
          id: 'battery_health',
          label: ar ? 'صحة البطارية' : 'Battery Health',
          value: ar ? 'غير متاحة' : 'Unavailable',
          status: 'unavailable',
          source: 'Live Sensor',
          detail: ar
            ? 'قراءة صحة البطارية الحقيقية متاحة في تطبيق أندرويد بس، المتصفح مبيعرضهاش'
            : 'Real battery health is only available in the Android app; browsers do not expose it',
        },
        {
          id: 'battery_state',
          label: ar ? 'حالة البطارية' : 'Battery State',
          value: `${batteryLevelPercent}%`,
          status: 'normal',
          source: 'Live Sensor',
          detail: bat.charging ? (ar ? 'متوصّل بالشاحن' : 'Plugged in') : ar ? 'على البطارية' : 'On battery',
        },
      );
    } catch {
      readings.push({
        id: 'battery_health',
        label: ar ? 'صحة البطارية' : 'Battery Health',
        value: ar ? 'محجوب' : 'Blocked',
        status: 'unavailable',
        source: 'Live Sensor',
        detail: ar ? 'المتصفح منع قراءة البطارية' : 'The browser blocked battery access',
      });
    }
  } else {
    readings.push({
      id: 'battery_health',
      label: ar ? 'صحة البطارية' : 'Battery Health',
      value: ar ? 'غير متاحة' : 'Unavailable',
      status: 'unavailable',
      source: 'Live Sensor',
      detail: ar
        ? 'المتصفح ده مبيسمحش بقراءة البطارية. شوف الإعدادات > البطارية، أو استخدم تطبيق أندرويد'
        : 'This browser does not allow battery reads. Check Settings > Battery, or use the Android app',
    });
  }

  onStage?.(
    ar ? 'طلب إذن الميكروفون وفحص مستوى الإشارة الصوتية...' : 'Requesting microphone permission & sampling audio codec...',
    44,
  );
  const micProbe = await probeMicrophone();
  readings.push({
    id: 'mic_probe',
    label: ar ? 'مصفوفة الميكروفون' : 'Microphone Array',
    value:
      micProbe.status === 'verified'
        ? micProbe.noiseFloorDb !== null
          ? `${micProbe.noiseFloorDb} dBFS`
          : ar
            ? 'نشط'
            : 'Active'
        : micProbe.status === 'denied'
          ? ar
            ? 'تم رفض الإذن'
            : 'Permission Denied'
          : ar
            ? 'غير متاح'
            : 'Unavailable',
    status:
      micProbe.status === 'verified'
        ? 'normal'
        : micProbe.status === 'denied'
          ? 'warning'
          : 'unavailable',
    source: 'Permission',
    detail:
      micProbe.status === 'verified'
        ? ar
          ? 'تم التحقق من التقاط الصوت المباشر'
          : 'Live acoustic capture confirmed'
        : ar
          ? 'امنح إذن الميكروفون لاختبار حساس الصوت MEMS'
          : 'Grant microphone access to test MEMS input',
  });

  onStage?.(
    ar ? 'طلب إذن الكاميرا والتحقق من معالج الصور ISP...' : 'Requesting camera permission & verifying optical ISP...',
    68,
  );
  const cameraStatus = await probeCamera();
  readings.push({
    id: 'camera_probe',
    label: ar ? 'مستشعر الكاميرا ISP' : 'Optical Camera ISP',
    value:
      cameraStatus === 'verified'
        ? ar
          ? 'جاهز'
          : 'Ready'
        : cameraStatus === 'denied'
          ? ar
            ? 'تم رفض الإذن'
            : 'Permission Denied'
          : ar
            ? 'غير متاح'
            : 'Unavailable',
    status:
      cameraStatus === 'verified'
        ? 'normal'
        : cameraStatus === 'denied'
          ? 'warning'
          : 'unavailable',
    source: 'Permission',
    detail:
      cameraStatus === 'verified'
        ? ar
          ? 'تم تهيئة مسار الفيديو بنجاح'
          : 'Video pipeline initialized cleanly'
        : ar
          ? 'امنح إذن الكاميرا لفحص المستشعر البصري'
          : 'Grant camera access to verify sensor stream',
  });

  onStage?.(
    ar ? 'فحص الجيروسكوب IMU واتصال الشبكة...' : 'Checking IMU accelerometer & network baseband...',
    88,
  );
  const motionSensorStatus = await probeMotionSensors();
  readings.push({
    id: 'motion_probe',
    label: ar ? 'الجيروسكوب / التسارع' : 'IMU / Gyroscope',
    value:
      motionSensorStatus === 'verified'
        ? ar
          ? 'مستجيب'
          : 'Responsive'
        : motionSensorStatus === 'denied'
          ? ar
            ? 'تم رفض الإذن'
            : 'Permission Denied'
          : ar
            ? 'لا توجد حركة'
            : 'No Motion Event',
    status: motionSensorStatus === 'verified' ? 'normal' : 'unavailable',
    source: 'Live Sensor',
    detail:
      motionSensorStatus === 'verified'
        ? ar
          ? 'بث مستشعر التسارع ثلاثي المحاور نشط'
          : '3-axis accelerometer stream active'
        : ar
          ? 'الجهاز ثابت أو متصفح مكتبي بدون حساس حركة'
          : 'Desktop or stationary browser without IMU stream',
  });

  const cpuCores = navigator.hardwareConcurrency || 4;
  const deviceMemoryGb = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null;
  const networkType = nav.connection?.effectiveType
    ? `${nav.connection.effectiveType.toUpperCase()} (${nav.connection.rtt ?? 0} ms)`
    : navigator.onLine
      ? ar
        ? 'متصل'
        : 'Online'
      : ar
        ? 'غير متصل'
        : 'Offline';

  readings.push({
    id: 'compute_link',
    label: ar ? 'المعالج والاتصال' : 'SoC & Baseband',
    value: ar
      ? `${cpuCores} أنوية${deviceMemoryGb ? ` · ${deviceMemoryGb} GB` : ''}`
      : `${cpuCores} Cores${deviceMemoryGb ? ` · ${deviceMemoryGb} GB` : ''}`,
    status: navigator.onLine ? 'normal' : 'critical',
    source: 'Live Sensor',
    detail: ar ? `الشبكة: ${networkType}` : `Network: ${networkType}`,
  });

  onStage?.(ar ? 'فحص حساس البصمة (بعد موافقتك)...' : 'Testing the fingerprint sensor (with your permission)...', 94);
  const fp = await probeFingerprint(ar, options.askFingerprintConsent);
  readings.push(fp.reading);

  onStage?.(ar ? 'اكتمل الفحص المباشر' : 'Scan complete', 100);

  return {
    scannedAt: new Date().toISOString(),
    batteryHealthPercent,
    batteryHealthLabel,
    chargingCurrentMa,
    chargingCurrentLabel,
    batteryLevelPercent,
    isCharging,
    voltageEstimateMv,
    batteryTempC,
    batteryMeasuredBy,
    fingerprintStatus: fp.status,
    micStatus: micProbe.status,
    cameraStatus,
    motionSensorStatus,
    networkType,
    cpuCores,
    deviceMemoryGb,
    readings,
  };
}
