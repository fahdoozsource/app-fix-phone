import { test } from "node:test";
import assert from "node:assert/strict";

test('stock AI introduction is removed except for identity questions', async()=>{
  const {removeStockIntroduction}=await import('../src/lib/replyParser.ts');
  const text='أنا وكيل ذكاء اصطناعي من DooZ PHONE. راجع الكابل.';
  assert.equal(removeStockIntroduction(text,'الشحن بطيء'),'راجع الكابل.');
  assert.equal(removeStockIntroduction(text,'هل أنت ذكاء اصطناعي؟'),text);
});
