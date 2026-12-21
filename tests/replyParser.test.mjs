import { test } from "node:test";
import assert from "node:assert/strict";

test('stock AI introduction is removed except for identity questions', async()=>{
  const {removeStockIntroduction}=await import('../src/lib/replyParser.ts');
  const text='أنا وكيل ذكاء اصطناعي من DooZ PHONE. راجع الكابل.';
  assert.equal(removeStockIntroduction(text,'الشحن بطيء'),'راجع الكابل.');
  assert.equal(removeStockIntroduction(text,'هل أنت ذكاء اصطناعي؟'),text);
});

test('all numbered problem paragraphs are boxed including five and six', async()=>{
  const {splitReply}=await import('../src/lib/replyParser.ts');
  const text='المشكلة الخامسة احتمال في البطارية\nالحل: مراجعة فني\n\nالمشكلة السادسة احتمال آخر\nالحل: فحص';
  const blocks=splitReply(text);
  assert.deepEqual(blocks.map(x=>x.kind),['problem','problem']);
  assert.equal(blocks.map(x=>x.text).join('\n\n'),text);
});

test('scan replies avoid assuming battery health or a completed repair', async()=>{
  const {scanReply}=await import('../src/lib/scanReply.ts');
  assert.match(scanReply('ar',true),/ما تثبتش سلامة البطارية/);
  assert.match(scanReply('ar',false),/هل المشكلة بتحصل مع شاحن وكابل تانيين/);
  assert.doesNotMatch(scanReply('ar',true),/الحلول السابقة مجابتش نتيجة/);
});
