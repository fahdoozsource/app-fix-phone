import { FAULT_I18N } from './i18n';
import type { AppLanguage } from '../types';

// "Realme" + "Realme 10" must not show as "Realme Realme 10"
export function deviceName(brand: string, model: string): string {
  const b = (brand || '').trim();
  const m = (model || '').trim();
  if (!b) return m;
  if (!m) return b;
  return m.toLowerCase().startsWith(b.toLowerCase()) ? m : `${b} ${m}`;
}

// The Worker returns the fault category as its English key ("Camera & Sensors"). Show it in the chosen language.
export function localizeComponent(value: string, lang: AppLanguage): string {
  const entry = (FAULT_I18N[lang] as Record<string, { label: string } | undefined>)[value];
  return entry?.label ?? value;
}

export function probeLabel(status: string, lang: AppLanguage): string {
  const m: Record<string, [string, string]> = {
    verified: ['شغّال', 'working'],
    denied: ['الإذن مرفوض', 'permission denied'],
    unavailable: ['غير متاح', 'unavailable'],
    read_not_matched: ['شغّال (بيقرأ الصباع)', 'working (reads the finger)'],
    no_response: ['ما استجابش', 'no response'],
    not_enrolled: ['مفيش بصمة مسجّلة', 'no fingerprint enrolled'],
    no_hardware: ['مفيش حساس', 'no sensor'],
    hw_unavailable: ['مش متاح للنظام', 'unavailable to the system'],
    skipped: ['اتخطى', 'skipped'],
  };
  const v = m[status] ?? m.unavailable;
  return lang === 'ar' ? v[0] : v[1];
}
