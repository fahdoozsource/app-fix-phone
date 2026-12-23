export type AppLanguage = 'ar' | 'en';

export type AppScreen = 'home' | 'diagnose' | 'results' | 'knowledge';

export type FaultCategory =
  | 'ميزة أو إعداد مش عارف أشغّله'
  | 'الشاشة واللمس'
  | 'البطارية والشحن'
  | 'الكاميرا'
  | 'الشبكة والإشارة'
  | 'الصوت'
  | 'الأداء والسخونة'
  | 'المياه والرطوبة'
  | 'الأزرار والحساسات'
  | 'الجهاز لا يعمل'
  | 'اللوحة الأم'
  | 'أعطال أخرى';

export interface DeviceSelection {
  brand: string;
  model: string;
  faultCategory: FaultCategory;
  /** العيب بالتحديد كما يختاره المستخدم (نظير القوائم في الموقع) */
  fault: string;
  faultDescription: string;
}

export interface HardwareReading {
  id: string;
  label: string;
  value: string;
  unit?: string;
  status: 'normal' | 'warning' | 'critical' | 'unavailable';
  source: 'Live Sensor' | 'Calculated' | 'Permission';
  detail: string;
}

export interface LiveDiagnosticReport {
  scannedAt: string;
  networkStatus?: { active?: boolean; transport?: 'wifi'|'cellular'|'vpn'|'other'; validated?: boolean; captivePortal?: boolean };
  androidBattery?: { voltageMv?: number; temperatureC?: number; currentMa?: number; chargeCounterMah?: number; healthCode?: number; pluggedCode?: number; technology?: string; thermalStatus?: number; charging?: boolean; levelPct?: number };
  batteryHealthPercent: number | null;
  batteryHealthLabel: string;
  chargingCurrentMa: number | null;
  chargingCurrentLabel: string;
  batteryLevelPercent: number | null;
  isCharging: boolean | null;
  voltageEstimateMv: number | null;
  micStatus: 'verified' | 'denied' | 'unavailable';
  cameraStatus: 'verified' | 'denied' | 'unavailable';
  motionSensorStatus: 'verified' | 'denied' | 'unavailable';
  networkType: string;
  cpuCores: number;
  deviceMemoryGb: number | null;
  readings: HardwareReading[];
}

export interface DiagnosticMessage {
  id: string;
  role: 'user' | 'agent';
  /** Automatic scan message, not typed by the user. */
  auto?: boolean;
  scan?: boolean;
  scanReport?: LiveDiagnosticReport;
  text: string;
  timestamp: string;
  quickReplies?: string[];
  suspectedComponent?: string;
  confidence?: number;
  matchedFixIds?: string[];
}

export interface RepairStep {
  stepNumber: number;
  title: string;
  instruction: string;
  toolRequired?: string;
  verificationHint?: string;
}

export interface RepairPlan {
  rootCause: string;
  suspectedComponent: string;
  confidence: number;
  safetyNotice: string;
  diagnosticSummary: string;
  groundedFromFixIds: string[];
  groundedSourceNote: string;
  steps: RepairStep[];
}
