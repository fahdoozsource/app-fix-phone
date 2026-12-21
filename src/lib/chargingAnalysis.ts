export type Measurement = { id: string; value: string };
export type Evidence = { source?: string; id?: string; value?: unknown; expected?: unknown; matched?: boolean; note_ar?: string; note_en?: string };
export type Analysis = { level?: string; zone?: string; zone_en?: string; confidence?: string; part_if_any?: unknown; evidence?: Evidence[]; next_measurement?: unknown };

// Exact selections only: an unrelated battery symptom must not become a charging fault.
export function chargingSymptom(fault: string): string | null {
  const known: Record<string, string> = {
    'مش بيشحن': 'no-charge', 'الشحن بطيء': 'slow-charge',
    'الشحن بيفصل ويوصل': 'intermittent-charge', 'البطارية بتسخن وقت الشحن': 'heat-while-charging',
  };
  const matches = fault.split('، ').map(part => known[part]).filter(Boolean);
  return matches.length === 1 ? matches[0] : null;
}

// The Worker currently describes every entry in measurements as technician evidence.
// Only explicitly entered measurements may be checked against that evidence.
export function safePartResult(result: Analysis, measurements: Measurement[]): boolean {
  if (!['suspected_part', 'confirmed'].includes(result.level || '') || typeof result.part_if_any !== 'string' || !result.part_if_any.trim()) return false;
  const part = result.part_if_any;
  return Array.isArray(result.evidence) && result.evidence.some(e =>
    e.source === 'technician_measurement' && e.matched === true && typeof e.expected === 'string' && !!e.expected.trim() &&
    (e.note_ar || '').includes(part) && measurements.some(m => m.id === e.id && m.value === String(e.value))
  );
}
