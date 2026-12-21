import type { LiveDiagnosticReport } from '../types';

const MISSING = 'غير متاح';
const value = (x: unknown): number | string => typeof x === 'number' && Number.isFinite(x) ? x : MISSING;

// These are supporting Android readings, not technician measurements. In particular,
// battery current is not USB input current (ibus) and must never be mapped to it.
export function chargingReadings(report: LiveDiagnosticReport | null): Record<string, number | string> {
  const b = report?.androidBattery;
  return {
    voltageMv: value(b?.voltageMv),
    batteryCurrentMa: value(b?.currentMa),
    tempC: value(b?.temperatureC),
    chargeCounterMah: value(b?.chargeCounterMah),
    batteryLevelPercent: value(b?.levelPct ?? report?.batteryLevelPercent),
    batteryHealthCode: value(b?.healthCode),
    pluggedCode: value(b?.pluggedCode),
    thermalStatus: value(b?.thermalStatus),
  };
}
