import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runLiveHardwareScan } from '../src/lib/liveDiagnostic.ts';

test('battery level does not fabricate health, current or voltage', async () => {
  const oldNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const oldWindow = globalThis.window;
  Object.defineProperty(globalThis, 'navigator', { configurable:true, value:{ getBattery:async()=>({level:0.51,charging:true}), onLine:true, hardwareConcurrency:8 } });
  globalThis.window = {};
  try {
    const report = await runLiveHardwareScan('en', undefined, 'البطارية والشحن');
    assert.equal(report.batteryLevelPercent, 51);
    assert.equal(report.batteryHealthPercent, null);
    assert.equal(report.chargingCurrentMa, null);
    assert.equal(report.voltageEstimateMv, null);
    assert.equal(report.micStatus, 'unavailable');
    assert.equal(report.cameraStatus, 'unavailable');
    assert.equal(report.readings.find(r=>r.id==='charging_current').status, 'unavailable');
  } finally { if(oldNavigator) Object.defineProperty(globalThis,'navigator',oldNavigator); else delete globalThis.navigator; globalThis.window=oldWindow; }
});

test('microphone scope opens only its own stream and does not claim health', async () => {
  const oldNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const oldWindow = globalThis.window;
  let stopped = 0;
  const track = { stop:()=>{stopped++} };
  Object.defineProperty(globalThis, 'navigator', { configurable:true, value:{ onLine:true, mediaDevices:{ getUserMedia:async()=>({ getTracks:()=>[track], getAudioTracks:()=>[track], getVideoTracks:()=>[track] }) } } });
  globalThis.window = {};
  try {
    const report = await runLiveHardwareScan('en', undefined, 'الصوت', 'الميكروفون');
    assert.equal(stopped, 1);
    assert.equal(report.micStatus, 'verified');
    assert.equal(report.cameraStatus, 'unavailable');
    assert.match(report.readings.find(r=>r.id==='mic_probe').detail, /does not prove/);
  } finally { if(oldNavigator) Object.defineProperty(globalThis,'navigator',oldNavigator); else delete globalThis.navigator; globalThis.window=oldWindow; }
});

test('reply formatting preserves all text and groups problem with its fix', async () => {
  const { splitReply } = await import('../src/lib/replyParser.ts');
  const text = 'Intro\n\nProblem 1: cable\n\nFix: try another cable\n\nWhat happens?';
  const blocks = splitReply(text);
  assert.equal(blocks.length, 3);
  assert.equal(blocks[1].kind, 'problem');
  assert.equal(blocks.map(b=>b.text).join('\n\n'), text);
  assert.equal(splitReply('نص عادي')[0].text, 'نص عادي');
});

test('charging and unrelated problems never request camera or microphone', async () => {
  const oldNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const oldWindow = globalThis.window;
  let requested = 0;
  Object.defineProperty(globalThis, 'navigator', { configurable:true, value:{ mediaDevices:{ getUserMedia:async()=>{requested++; throw Error('unexpected');} } } });
  globalThis.window = {};
  try {
    await runLiveHardwareScan('en', undefined, 'البطارية والشحن', 'مش بيشحن');
    await runLiveHardwareScan('en', undefined, 'الصوت', 'السماعة');
    assert.equal(requested, 0);
  } finally { if(oldNavigator) Object.defineProperty(globalThis,'navigator',oldNavigator); else delete globalThis.navigator; globalThis.window=oldWindow; }
});
