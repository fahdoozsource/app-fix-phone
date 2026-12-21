import type { DiagnosticMessage, LiveDiagnosticReport } from '../types';

/** The backend exempts at most one automatic user message per conversation. */
export function canSendAutomaticScan(messages: DiagnosticMessage[], sessionId: string, ended: boolean): boolean {
  return Boolean(sessionId) && !ended && !messages.some(message => message.auto === true);
}

export function scanMessageText(report: LiveDiagnosticReport, title: string): string {
  return `${title}:\n${shareableReadings(report).map(reading => `${reading.label}: ${reading.value}${reading.detail ? ` (${reading.detail})` : ""}`).join('\n')}`;
}

// Current and charge counter values vary across Android devices and are not USB input measurements.
export function shareableReadings(report: LiveDiagnosticReport) {
  return report.readings.filter(r => !['native_current', 'native_charge_counter'].includes(r.id));
}
export function hasScanEvidence(report: LiveDiagnosticReport) {
  return shareableReadings(report).some(r => r.status !== 'unavailable');
}
export function safeScanReport(report: LiveDiagnosticReport): LiveDiagnosticReport {
  const battery = report.androidBattery;
  return { ...report, readings: shareableReadings(report), androidBattery: battery ? {levelPct:battery.levelPct, charging:battery.charging, voltageMv:battery.voltageMv, temperatureC:battery.temperatureC} : undefined };
}
