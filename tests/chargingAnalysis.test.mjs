import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chargingSymptom, safePartResult } from '../src/lib/chargingAnalysis.ts';

test('only explicit charging symptoms are sent as charging symptoms', () => {
  assert.equal(chargingSymptom('مش بيشحن'),'no-charge');
  assert.equal(chargingSymptom('البطارية بتخلص بسرعة'),null);
  assert.equal(chargingSymptom(''),null);
});

test('part requires matched technician measurement and expected comparison', () => {
  const measurements = [{id:'flex-continuity', value:'open'}];
  const valid = {level:'confirmed', part_if_any:'فلاتة الشحن', evidence:[{source:'technician_measurement',id:'flex-continuity',value:'open',matched:true,expected:'continuity',note_ar:'فلاتة الشحن مفتوحة'}]};
  assert.equal(safePartResult(valid, measurements),true);
  assert.equal(safePartResult(valid, []),false);
  assert.equal(safePartResult({...valid,level:'zone'}, measurements),false);
  assert.equal(safePartResult({...valid,evidence:[{...valid.evidence[0],source:'app_reading'}]},measurements),false);
  assert.equal(safePartResult({...valid,evidence:[{...valid.evidence[0],expected:''}]},measurements),false);
  assert.equal(safePartResult(valid,[{id:'flex-continuity',value:'ok'}]),false);
});
