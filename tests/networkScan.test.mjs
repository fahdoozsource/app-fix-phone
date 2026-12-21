import {test} from 'node:test';
import assert from 'node:assert/strict';
import {networkReadings,scanScope} from '../src/lib/liveDiagnostic.ts';
test('network check reports system state without inventing signal or SIM health',()=>{
  assert.equal(scanScope('الشبكة والإشارة').network,true);
  assert.equal(scanScope('الكاميرا').network,false);
  const rows=networkReadings({active:true,transport:'wifi',validated:false,captivePortal:false},'en');
  assert.equal(rows.find(r=>r.id==='network_transport').value,'Wi-Fi');
  assert.equal(rows.find(r=>r.id==='network_validated').value,'Not validated or validation incomplete');
  assert.equal(rows.find(r=>r.id==='network_signal').status,'unavailable');
  assert.match(rows[0].detail,/does not establish/);
  assert.ok(networkReadings(null,'ar').every(r=>r.status==='unavailable'));
});
