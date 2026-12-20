import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Android launcher icon uses the supplied square logo', async () => {
  const drawable = await readFile('native-android/res/drawable/dooz_icon.xml', 'utf8');
  const logo = await readFile('native-android/res/drawable-nodpi/dooz_logo.png');
  const workflow = await readFile('.github/workflows/android.yml', 'utf8');
  assert.match(drawable, /@drawable\/dooz_logo/);
  assert.equal(logo.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(logo.readUInt32BE(16), 512);
  assert.equal(logo.readUInt32BE(20), 512);
  assert.match(workflow, /@mipmap\/ic_launcher_round\|@drawable\/dooz_icon/);
});
