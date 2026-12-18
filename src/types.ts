export type AppLanguage = 'ar' | 'en';

export type AppScreen = 'home' | 'diagnose' | 'results' | 'knowledge';

export type FaultCategory =
  | 'Power & Charging'
  | 'Battery & Thermal'
  | 'Display & Touch'
  | 'Audio & Mic'
  | 'Camera & Sensors'
  | 'Network & Connectivity'
  | 'Boot & Firmware'
  | 'Other';

export interface DeviceSelection {
  brand: string;
  model: string;
  faultCategory: FaultCategory;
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

export type FingerprintProbeStatus =
  | 'verified'
  | 'read_not_matched'
  | 'no_response'
  | 'not_enrolled'
  | 'no_hardware'
  | 'hw_unavailable'
  | 'skipped'
  | 'unavailable';

export interface LiveDiagnosticReport {
  scannedAt: string;
  batteryHealthPercent: number | null;
  batteryHealthLabel: string;
  chargingCurrentMa: number | null;
  chargingCurrentLabel: string;
  batteryLevelPercent: number | null;
  isCharging: boolean | null;
  voltageEstimateMv: number | null; // measured battery voltage in mV (null when the phone does not expose it)
  batteryTempC: number | null;
  batteryMeasuredBy: 'android' | 'browser' | 'none';
  fingerprintStatus: FingerprintProbeStatus;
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
  text: string;
  timestamp: string;
  quickReplies?: string[];
  suspectedComponent?: string;
  confidence?: number;
  matchedFixIds?: string[];
  auto?: boolean; // message written by the app itself (e.g. live-scan result), not typed by the customer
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

export interface VerifiedFixRecord {
  id: string;
  brand: string;
  model: string;
  faultCategory: string;
  faultDescription: string;
  rootCause: string;
  safetyNotice: string;
  diagnosticSummary: string;
  steps: string[];
  resolvedCount: number;
  notResolvedCount?: number;
  updatedAt: string;
  source: 'community' | 'firestore' | 'baseline';
}

export interface UserSessionRecord {
  id: string;
  brand: string;
  model: string;
  faultDescription: string;
  rootCause: string;
  safetyNotice: string;
  outcome: 'in_progress' | 'resolved' | 'not_resolved';
  completedSteps: number;
  totalSteps: number;
  updatedAt: string;
}

export interface AppVersionInfo {
  currentVersion: string;
  latestVersion: string;
  updateAvailable: boolean;
  releaseNotesAr: string;
  releaseNotesEn: string;
  releasedAt: string;
}
