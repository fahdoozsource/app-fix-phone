import type { DiagnosticMessage, LiveDiagnosticReport } from '../types';

/** The backend exempts at most one automatic user message per conversation. */
export function canSendAutomaticScan(messages: DiagnosticMessage[], sessionId: string, ended: boolean): boolean {
  return Boolean(sessionId) && !ended && !messages.some(message => message.auto === true);
}

export function scanMessageText(report: LiveDiagnosticReport, title: string): string {
  return `${title}:\n${report.readings.map(reading => `${reading.label}: ${reading.value}`).join('\n')}`;
}
