import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chargingReadings } from '../src/lib/chargingReadings.ts';

test('Android battery readings remain supporting evidence, never USB current', () => {
  const r = chargingReadings({ androidBattery: { voltageMv:3920, currentMa:-905, temperatureC:29.8, chargeCounterMah:1500, levelPct:0 } });
  assert.equal(r.voltageMv,3920);
  assert.equal(r.batteryCurrentMa,-905);
  assert.equal(r.tempC,29.8);
  assert.equal(r.batteryLevelPercent,0);
  assert.equal('ibus' in r,false);
  assert.equal(r.batteryHealthCode,'غير متاح');
});

test('missing and non-finite readings are never substituted with numbers', () => {
  const r = chargingReadings({ androidBattery: { voltageMv: NaN, currentMa: Infinity } });
  assert.equal(r.voltageMv,'غير متاح');
  assert.equal(r.batteryCurrentMa,'غير متاح');
  assert.equal(chargingReadings(null).tempC,'غير متاح');
});
