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

test('empty checks cannot be sent and unsafe current is not shared', async()=>{
  const {hasScanEvidence,safeScanReport}=await import('../src/lib/automaticScan.ts');
  const report={readings:[],androidBattery:{currentMa:0.173,chargeCounterMah:1600,levelPct:32}};
  assert.equal(hasScanEvidence(report),false);
  report.readings=[{id:'native_current',status:'normal',label:'Current',value:'0.173 mA'}];
  assert.equal(hasScanEvidence(report),false);
  report.readings.push({id:'native_level',status:'normal',label:'Level',value:'32%'});
  assert.equal(hasScanEvidence(report),true);
  const safe=safeScanReport(report);
  assert.equal(safe.androidBattery.currentMa,undefined);
  assert.equal(safe.androidBattery.chargeCounterMah,undefined);
  assert.equal(safe.readings.length,1);
});

test('safe report retains network facts while omitting unsupported current', async()=>{
  const {safeScanReport}=await import('../src/lib/automaticScan.ts');
  const safe=safeScanReport({readings:[],networkStatus:{active:true,transport:'wifi',validated:false},androidBattery:{currentMa:0.17,levelPct:40}});
  assert.deepEqual(safe.networkStatus,{active:true,transport:'wifi',validated:false});
  assert.equal(safe.androidBattery.currentMa,undefined);
});
