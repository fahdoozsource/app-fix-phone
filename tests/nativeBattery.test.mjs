import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateBatteryVoltage} from '../src/lib/nativeHealth.ts';
test('reject implausible voltage without guessing the device unit',()=>{
 assert.equal(validateBatteryVoltage(3),undefined);
 assert.equal(validateBatteryVoltage(3900),3900);
 assert.equal(validateBatteryVoltage(NaN),undefined);
 assert.equal(validateBatteryVoltage(-1),undefined);
});
