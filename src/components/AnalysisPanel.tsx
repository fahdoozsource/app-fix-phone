import { useState } from 'react';
import { X, ShieldAlert } from 'lucide-react';
import { brainRequest } from '../lib/api';
import { chargingReadings } from '../lib/chargingReadings';
import type { AppLanguage, DeviceSelection, DiagnosticMessage, LiveDiagnosticReport } from '../types';

type Analysis = { level?: string; part_if_any?: unknown; customer_message_ar?: string; customer_message_en?: string; technician_note?: string; evidence?: { source?:string; id?:string; value?:unknown; expected?:unknown; matched?:boolean; note_ar?:string; note_en?:string }[]; next_measurement?:unknown };
type Measurement = {id:string;value:string};
const fields = [
  {id:'vbus',ar:'جهد الدخل VBUS (V)',en:'Input voltage VBUS (V)',numeric:true},
  {id:'ibus',ar:'تيار الدخل IBUS (mA)',en:'Input current IBUS (mA)',numeric:true},
  {id:'vbat',ar:'جهد البطارية VBAT (V)',en:'Battery voltage VBAT (V)',numeric:true},
  {id:'temp',ar:'الحرارة (°C)',en:'Temperature (°C)',numeric:true},
  {id:'port-physical',ar:'فحص بصري',en:'Visual inspection',numeric:false},
  {id:'flex-continuity',ar:'قياس الاستمرارية',en:'Continuity measurement',numeric:false},
] as const;
const choices:Record<string,{value:string;ar:string;en:string}[]> = {
 'port-physical':[{value:'clean',ar:'نظيف',en:'Clean'},{value:'dirty',ar:'متسخ',en:'Dirty'},{value:'damaged',ar:'تلف ظاهر',en:'Visible damage'}],
 'flex-continuity':[{value:'open',ar:'مفتوح',en:'Open'},{value:'weak',ar:'ضعيف',en:'Weak'},{value:'ok',ar:'استمرارية',en:'Continuity'}],
};
const symptoms=[['','—'],['no-charge','لا يشحن / Not charging'],['slow-charge','شحن بطيء / Slow charging'],['intermittent-charge','شحن متقطع / Intermittent'],['port-loose','اتصال غير ثابت / Loose connection'],['wireless-no','شحن لاسلكي / Wireless'],['heat-while-charging','سخونة عند الشحن / Heating']];
function safePartResult(result:Analysis, measurements:Measurement[]) {
 if (result.level !== 'suspected_part' && result.level !== 'confirmed') return false;
 if (typeof result.part_if_any !== 'string' || !result.part_if_any.trim()) return false;
 return Array.isArray(result.evidence) && result.evidence.some(e=>e.source==='technician_measurement' && e.matched===true && typeof e.expected==='string' && e.expected.trim() && (e.note_ar||'').includes(result.part_if_any as string) && measurements.some(m=>m.id===e.id && String(m.value)===String(e.value)));
}
export function AnalysisPanel({lang,device,messages,report,onClose}:{lang:AppLanguage;device:DeviceSelection;messages:DiagnosticMessage[];report:LiveDiagnosticReport|null;onClose:()=>void}) {
 const ar=lang==='ar';
 const [symptom,setSymptom]=useState(''), [values,setValues]=useState<Record<string,string>>({}), [result,setResult]=useState<Analysis|null>(null), [busy,setBusy]=useState(false), [error,setError]=useState('');
 const measurements=Object.entries(values).filter(([,v])=>v.trim()).map(([id,value])=>({id,value:value.trim()}));
 async function analyze(){
  if (fields.some(f=>f.numeric && values[f.id]?.trim() && !/^-?\d+(?:\.\d+)?$/.test(values[f.id].trim()))) {setError(ar?'اكتب القياسات الرقمية بأرقام واضحة فقط.':'Enter numeric measurements as numbers only.');return;}
  setBusy(true);setError('');setResult(null);
  try {
   const readings=chargingReadings(report);
   const data=await brainRequest('analyze',{family:'charging',symptom,readings,measurements,device,conversation:messages,language:lang});
   if(!data || !['zone','suspected_part','confirmed'].includes(data.level) || !Array.isArray(data.evidence)) throw new Error('invalid');
   setResult(data);
  } catch { setError(ar?'تعذر تحليل القياسات الآن. حاول مرة تانية.':'Could not analyze measurements now. Please try again.'); }
  finally { setBusy(false); }
 }
 const validated=result && safePartResult(result,measurements);
 return <div className="overlay" onClick={()=>!busy&&onClose()}><section className="sheet analysis-panel" role="dialog" aria-modal="true" aria-label={ar?'تحليل القياسات':'Measurement analysis'} onClick={e=>e.stopPropagation()}>
  <div className="sheet-top"><div><span className="section-kicker">DOOZ ANALYSIS</span><h2>{ar?'تحليل قياسات الشحن':'Charging measurement analysis'}</h2></div><button className="icon-btn" aria-label={ar?'إغلاق':'Close'} onClick={onClose} disabled={busy}><X size={22}/></button></div>
  <p className="subtitle">{ar?'للشحن فقط حاليًا. القياسات اختيارية وتُرسل لخدمة التحليل عند الضغط على الزر، ولا تُحفظ في السجل.':'Charging only for now. Measurements are optional, sent to the analysis service on request, and not saved in history.'}</p>
  <p className="warning"><ShieldAlert size={17}/>{ar?' القياسات الكهربائية لفني مؤهل فقط. أوقف الفحص لو الجهاز مبلول أو البطارية منتفخة. لا تخمّن أي قراءة.':' Electrical measurements are for qualified technicians only. Stop if the device is wet or the battery is swollen. Never guess a reading.'}</p>
  <label className="field-label" htmlFor="symptom">{ar?'العرض (اختياري)':'Symptom (optional)'}</label><select id="symptom" className="input" value={symptom} onChange={e=>setSymptom(e.target.value)}>{symptoms.map(([v,label])=><option key={v} value={v}>{label}</option>)}</select>
  {fields.map(f=><div key={f.id}><label className="field-label" htmlFor={'measurement-'+f.id}>{ar?f.ar:f.en}</label>{f.numeric?<input id={'measurement-'+f.id} className="input" inputMode="decimal" value={values[f.id]||''} onChange={e=>setValues({...values,[f.id]:e.target.value})} placeholder={ar?'اتركه فاضي لو غير متاح':'Leave blank if unavailable'}/>:<select id={'measurement-'+f.id} className="input" value={values[f.id]||''} onChange={e=>setValues({...values,[f.id]:e.target.value})}><option value="">{ar?'غير متاح':'Unavailable'}</option>{choices[f.id].map(c=><option value={c.value} key={c.value}>{ar?c.ar:c.en}</option>)}</select>}</div>)}
  <button className="primary wide" onClick={()=>void analyze()} disabled={busy}>{busy?(ar?'جاري التحليل...':'Analyzing...'):(ar?'حلّل القياسات':'Analyze measurements')}</button>
  {error&&<p className="error" role="alert">{error}</p>}
  {result&&<div className="panel"><strong>{ar?'النتيجة':'Result'}</strong>{validated?<><p>{result.level==='confirmed'?(ar?'القطعة حسب تحليل القياس:':'Part identified by measurement analysis:'):(ar?'قطعة مشتبه فيها بالقياس:':'Part suspected from measurement:')} {String(result.part_if_any)}</p><p className="muted">{ar?'النتيجة إرشادية وتحتاج مراجعة فني للمقارنة والقياس.':'This result is informational; a technician should review the measurement and comparison.'}</p>{result.evidence?.filter(e=>e.source==='technician_measurement'&&e.matched&&e.expected).map((e,i)=><p key={i}>{e.id}: {String(e.value)} · {ar?'المتوقع':'Expected'}: {String(e.expected)}</p>)}</>:<p>{ar?'النتيجة غير كافية لتسمية قطعة؛ يلزم فحص وقياس فني.':'The evidence is insufficient to name a part; a technician’s inspection and measurement are needed.'}</p>}{typeof result.next_measurement==='string' && <p><strong>{ar?'الخطوة الحاسمة التالية:':'Next decisive measurement:'}</strong> {fields.find(f=>f.id===result.next_measurement) ? (ar?fields.find(f=>f.id===result.next_measurement)?.ar:fields.find(f=>f.id===result.next_measurement)?.en) : (ar?'غير متاح — راجع فنيًا مؤهلًا':'Unavailable — consult a qualified technician')}</p>}{result.level!=='zone'&&!validated&&<p className="error">{ar?'تعذر التحقق من دليل كافٍ للنتيجة؛ لم نعرض اسم القطعة.':'The supporting evidence could not be verified; the part name is hidden.'}</p>}</div>}
 </section></div>;
}
