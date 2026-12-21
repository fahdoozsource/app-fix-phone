import type { LiveDiagnosticReport } from '../types';

const MISSING = 'غير متاح';
const value = (x: unknown): number | string => typeof x === 'number' && Number.isFinite(x) ? x : MISSING;

// These are supporting Android readings, not technician measurements. In particular,
// battery current is not USB input current (ibus) and must never be mapped to it.
export function chargingReadings(report: LiveDiagnosticReport | null): Record<string, number | string> {
  const b = report?.androidBattery;
  return {
    // System battery voltage is supportive telemetry, not a meter reading at the terminals.
    vbat: typeof b?.voltageMv === 'number' && Number.isFinite(b.voltageMv) ? b.voltageMv / 1000 : MISSING,
    temp: value(b?.temperatureC),
    vbus: MISSING,
    ibus: MISSING,
    'flex-continuity': MISSING,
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
