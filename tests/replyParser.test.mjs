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
  assert.match(scanReply('ar','الأداء والسخونة'),/لا يثبتان سلامتها/);
  assert.match(scanReply('ar','البطارية والشحن'),/هل المشكلة بتحصل مع شاحن وكابل تانيين/);
  assert.doesNotMatch(scanReply('ar','الأداء والسخونة'),/الحلول السابقة مجابتش نتيجة/);
});


test('every scan type gets a conservative response in both languages', async()=>{
  const {scanReply}=await import('../src/lib/scanReply.ts');
  const cases=[['الشبكة والإشارة',/قوة إشارة الشريحة/,/cellular signal/],['الكاميرا',/لا يثبت جودة الصورة/,/does not establish image quality/],['الصوت',/لا يثبت جودة التسجيل/,/does not establish recording quality/],['الأزرار والحساسات',/لا يثبت سلامة كل الحساسات/,/does not establish the health/],['المياه والرطوبة',/لا يشمل كل أجزاء الجهاز/,/does not cover every part/]];
  for(const [category,ar,en] of cases){ assert.match(scanReply('ar',category),ar);assert.match(scanReply('en',category),en);assert.match(scanReply('ar',category),/مش دليل على وجود عطل/); }
});


test('network scan interprets only the actual system state and selected fault',async()=>{
  const {scanReply}=await import('../src/lib/scanReply.ts');
  let reply=scanReply('ar','الشبكة والإشارة','الواي فاي بيفصل',{networkStatus:{active:true,transport:'wifi',validated:true}});
  assert.match(reply,/أندرويد أكد اتصال الإنترنت/);
  assert.match(reply,/مش اختبار لبيانات الشريحة/);
  assert.match(reply,/هل نفس شبكة الواي فاي شغالة/);
  reply=scanReply('ar','الشبكة والإشارة','الشريحة مش بتقرأ',{networkStatus:{active:false}});
  assert.match(reply,/لم يرصد اتصال بيانات نشطًا/);
  assert.match(reply,/هل الشريحة بتشتغل على موبايل تاني/);
  assert.doesNotMatch(reply,/الشريحة تالفة/);
  reply=scanReply('ar','الشبكة والإشارة','',{networkStatus:{active:true,validated:false}});
  assert.match(reply,/قد يكون التحقق لسه ما اكتملش/);
  reply=scanReply('ar','الشبكة والإشارة','',{networkStatus:{active:true,captivePortal:true}});
  assert.match(reply,/رصد صفحة تسجيل دخول/);
});
