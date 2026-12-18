import { Capacitor, registerPlugin } from '@capacitor/core';

// Real readings from the Android system. Only present inside the installed Android app.
export interface NativeBattery {
  levelPct?: number;
  status?: 'charging' | 'discharging' | 'full' | 'not_charging' | 'unknown';
  plugged?: 'ac' | 'usb' | 'wireless' | 'none';
  tempC?: number;
  voltageMv?: number;
  healthState?: 'good' | 'overheat' | 'dead' | 'over_voltage' | 'cold' | 'failure' | 'unknown';
  technology?: string;
  cycleCount?: number;
  chargeCounterMah?: number;
  currentNowMa?: number;
  fullCapacityMah?: number;
  designCapacityMah?: number;
  healthPct?: number;
  healthMethod?: 'os' | 'sysfs' | 'counter' | 'unavailable';
}

export type FingerprintStatus = 'ready' | 'not_enrolled' | 'no_hardware' | 'hw_unavailable' | 'unsupported';

export interface NativeFingerprintStatus {
  hasFingerprintFeature: boolean;
  status: FingerprintStatus;
}

export type FingerprintTestResult =
  | 'success'
  | 'read_not_matched'
  | 'cancelled'
  | 'timeout'
  | 'lockout'
  | 'hw_error'
  | 'error';

interface DeviceHealthPlugin {
  getBattery(): Promise<NativeBattery>;
  getFingerprintStatus(): Promise<NativeFingerprintStatus>;
  testFingerprint(options: {
    title: string;
    subtitle: string;
    cancelText: string;
  }): Promise<{ result: FingerprintTestResult; attempts: number; code: number }>;
}

export const DeviceHealth = registerPlugin<DeviceHealthPlugin>('DeviceHealth');

export const nativeHealthAvailable = (): boolean =>
  Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('DeviceHealth');
