import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chargingReadings } from '../src/lib/chargingReadings.ts';

test('Android battery readings remain supporting evidence, never USB current', () => {
  const r = chargingReadings({ androidBattery: { voltageMv:3920, currentMa:-905, temperatureC:29.8, chargeCounterMah:1500, levelPct:0 } });
  assert.equal(r.voltageMv,3920);
  assert.equal(r.batteryCurrentMa,-905);
  assert.equal(r.tempC,29.8);
  assert.equal(r.batteryLevelPercent,0);
  assert.equal(r.ibus,'غير متاح');
  assert.equal(r.batteryHealthCode,'غير متاح');
});

test('missing and non-finite readings are never substituted with numbers', () => {
  const r = chargingReadings({ androidBattery: { voltageMv: NaN, currentMa: Infinity } });
  assert.equal(r.voltageMv,'غير متاح');
  assert.equal(r.batteryCurrentMa,'غير متاح');
  assert.equal(chargingReadings(null).tempC,'غير متاح');
});

test('battery voltage is converted from mV to V only as supporting telemetry', () => {
  const r = chargingReadings({ androidBattery: { voltageMv:3920, temperatureC:30, currentMa:500 } });
  assert.equal(r.vbat, 3.92);
  assert.equal(r.temp, 30);
  assert.equal(r.ibus, 'غير متاح');
  assert.equal(r.vbus, 'غير متاح');
  assert.equal(r['flex-continuity'], 'غير متاح');
  assert.equal(chargingReadings({androidBattery:{voltageMv:Infinity}}).vbat, 'غير متاح');
});
