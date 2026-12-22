export type ReplyBlock = { kind:'text'|'problem'; text:string };
// Keep every paragraph, even when the response does not match any known format.
export function splitReply(text:string):ReplyBlock[] {
  const paragraphs = text.split(/\n\s*\n/).filter(p=>p.trim());
  const blocks:ReplyBlock[] = [];
  for (const paragraph of paragraphs) {
    const p = paragraph.trim();
    const startsProblem = /^(?:problem\s*(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)|المشكلة\s*(?:\d+|الأولى|الثانية|الثالثة|الرابعة|الخامسة|السادسة|السابعة|الثامنة|التاسعة|العاشرة)|سبب\s*(?:\d+|أول|ثاني))/i.test(p);
    const startsFix = /^(?:fix|solution|الحل)\s*[:：]/i.test(p);
    if (startsProblem) blocks.push({kind:'problem',text:p});
    else if (startsFix && blocks.at(-1)?.kind === 'problem') blocks[blocks.length-1].text += '\n\n' + p;
    else blocks.push({kind:'text',text:p});
  }
  return blocks;
}

// Remove an unsolicited stock introduction, never an answer to a question about identity.
export function removeStockIntroduction(text:string, userText:string): string {
  if (/ذكاء|روبوت|بوت|مين انت|من أنت|who are you|\bai\b|artificial intelligence/i.test(userText)) return text;
  const cleaned=text.replace(/^\s*أنا وكيل ذكاء اصطناعي من\s+DooZ(?:\s+FIX)?\s+PHONE[.،!]?\s*/i,'').trim();
  return cleaned || text;
}
