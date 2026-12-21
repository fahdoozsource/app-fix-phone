import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canSendAutomaticScan,scanMessageText} from '../src/lib/automaticScan.ts';
test('automatic scan needs a live session and never sends twice',()=>{
  assert.equal(canSendAutomaticScan([], '', false),false);
  assert.equal(canSendAutomaticScan([], 'signed-session', true),false);
  assert.equal(canSendAutomaticScan([{role:'user',auto:true}], 'signed-session', false),false);
  assert.equal(canSendAutomaticScan([{role:'user'}], 'signed-session', false),true);
});
test('automatic scan text includes only the reported readings',()=>{
  assert.equal(scanMessageText({readings:[{label:'Voltage',value:'غير متاح'}]}, 'Check'), 'Check:\nVoltage: غير متاح');
});
