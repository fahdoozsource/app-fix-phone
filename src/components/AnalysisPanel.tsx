import { useEffect, useRef, useState } from 'react';
import { X, ShieldAlert } from 'lucide-react';
import { brainRequest } from '../lib/api';
import { chargingReadings } from '../lib/chargingReadings';
import { chargingSymptom, safePartResult, type Analysis, type Measurement } from '../lib/chargingAnalysis';
import type { AppLanguage, DeviceSelection, DiagnosticMessage, LiveDiagnosticReport } from '../types';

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
export function AnalysisPanel({lang,device,messages,report,onClose,autoAnalyze=false,sessionId=""}:{lang:AppLanguage;device:DeviceSelection;messages:DiagnosticMessage[];report:LiveDiagnosticReport|null;onClose:()=>void;autoAnalyze?:boolean;sessionId?:string}) {
 const ar=lang==='ar';
 const [symptom,setSymptom]=useState(chargingSymptom(device.fault) || ''), [values,setValues]=useState<Record<string,string>>({}), [result,setResult]=useState<Analysis|null>(null), [busy,setBusy]=useState(false), [error,setError]=useState('');
 const autoStarted=useRef(false);
 const [analyzedMeasurements,setAnalyzedMeasurements]=useState<Measurement[]>([]);
 const measurements=Object.entries(values).filter(([id,v])=>id!=='port-physical' && v.trim()).map(([id,value])=>({id,value:value.trim()}));
 async function analyze(observation?:string){
  if (fields.some(f=>f.numeric && values[f.id]?.trim() && !/^-?\d+(?:\.\d+)?$/.test(values[f.id].trim()))) {setError(ar?'اكتب القياسات الرقمية بأرقام واضحة فقط.':'Enter numeric measurements as numbers only.');return;}
  setBusy(true);setError('');setResult(null);
  try {
   const readings={...chargingReadings(report), portPhysicalObservation: observation || values['port-physical'] || 'غير متاح'};
   const data=await brainRequest('analyze',{family:'charging',symptom,readings,measurements,device,conversation:messages.map(m=>`${m.role}: ${m.text}`).join('\n'),language:lang,sessionId});
   if(!data || !['zone','suspected_part','confirmed'].includes(data.level) || !Array.isArray(data.evidence)) throw new Error('invalid');
   setAnalyzedMeasurements(measurements); setResult(data);
  } catch { setError(ar?'تعذر تحليل القياسات الآن. حاول مرة تانية.':'Could not analyze measurements now. Please try again.'); }
  finally { setBusy(false); }
 }
 useEffect(()=>{ if(autoAnalyze && !autoStarted.current && chargingSymptom(device.fault)){ autoStarted.current=true; void analyze(); } },[]);
 const validated=result && safePartResult(result,analyzedMeasurements);
 return <div className="overlay" onClick={()=>!busy&&onClose()}><section className="sheet analysis-panel" role="dialog" aria-modal="true" aria-label={ar?'تحليل القياسات':'Measurement analysis'} onClick={e=>e.stopPropagation()}>
  <div className="sheet-top"><div><span className="section-kicker">DOOZ ANALYSIS</span><h2>{ar?'تحليل قياسات الشحن':'Charging measurement analysis'}</h2></div><button className="icon-btn" aria-label={ar?'إغلاق':'Close'} onClick={onClose} disabled={busy}><X size={22}/></button></div>
  <p className="subtitle">{ar?'للشحن فقط حاليًا. القياسات اختيارية ولا تُحفظ في السجل. أضف القياس المطلوب وأعد التحليل لتحديث النتيجة.':'Charging only for now. Measurements are optional and are not saved in history. Add the requested measurement and analyze again to update the result.'}</p>
  <p className="warning"><ShieldAlert size={17}/>{ar?' القياسات الكهربائية لفني مؤهل فقط. أوقف الفحص لو الجهاز مبلول أو البطارية منتفخة. لا تخمّن أي قراءة.':' Electrical measurements are for qualified technicians only. Stop if the device is wet or the battery is swollen. Never guess a reading.'}</p>
  <button className="primary wide" onClick={()=>void analyze()} disabled={busy}>{busy?(ar?'جاري التحليل...':'Analyzing...'):(ar?'حلّل القراءات المتاحة':'Analyze available readings')}</button>
  <details><summary>{ar?'قياسات إضافية لفني مؤهل (اختياري)':'Additional measurements for a qualified technician (optional)'}</summary>
  <label className="field-label" htmlFor="symptom">{ar?'العرض (اختياري)':'Symptom (optional)'}</label><select id="symptom" className="input" disabled={busy} value={symptom} onChange={e=>{setSymptom(e.target.value);setResult(null)}}>{symptoms.map(([v,label])=><option key={v} value={v}>{label}</option>)}</select>
  {fields.map(f=><div key={f.id}><label className="field-label" htmlFor={'measurement-'+f.id}>{ar?f.ar:f.en}{f.id==='port-physical' ? (ar?' (ملاحظة المستخدم؛ لا تعد قياس فني)':' (user observation, not a technician measurement)') : ''}</label>{f.numeric?<input id={'measurement-'+f.id} className="input" disabled={busy} inputMode="decimal" value={values[f.id]||''} onChange={e=>{setValues({...values,[f.id]:e.target.value});setResult(null)}} placeholder={ar?'اتركه فاضي لو غير متاح':'Leave blank if unavailable'}/>:<select id={'measurement-'+f.id} className="input" disabled={busy} value={values[f.id]||''} onChange={e=>{setValues({...values,[f.id]:e.target.value});setResult(null)}}><option value="">{ar?'غير متاح':'Unavailable'}</option>{choices[f.id].map(c=><option value={c.value} key={c.value}>{ar?c.ar:c.en}</option>)}</select>}</div>)}
  </details>
  {error&&<p className="error" role="alert">{error}</p>}
  {result&&<div className="panel"><strong>{ar?'نتيجة تحليل الشحن':'Charging analysis result'}</strong>{!validated && result.level==='zone' && <p>{ar?'نطاق محتمل حسب العرض والبيانات المدخلة، غير مؤكد:':'Possible area based on the symptom and inputs, not confirmed:'} {ar?(result.zone || 'غير مؤكد'):(result.zone_en || 'Uncertain')}</p>}{validated && <p>{ar?'درجة الثقة من خدمة التحليل:':'Confidence from analysis service:'} {result.confidence || (ar?'غير متاح':'Unavailable')}</p>}{validated?<><p>{result.level==='confirmed'?(ar?'القطعة حسب تحليل القياس:':'Part identified by measurement analysis:'):(ar?'قطعة مشتبه فيها بالقياس:':'Part suspected from measurement:')} {String(result.part_if_any)}</p><p className="muted">{ar?'النتيجة إرشادية وتحتاج مراجعة فني للمقارنة والقياس.':'This result is informational; a technician should review the measurement and comparison.'}</p>{result.evidence?.filter(e=>e.source==='technician_measurement'&&e.matched&&e.expected).map((e,i)=><p key={i}>{e.id}: {String(e.value)} · {ar?'المتوقع':'Expected'}: {String(e.expected)}</p>)}</>:<p>{ar?'النتيجة غير كافية لتسمية قطعة؛ يلزم فحص وقياس فني.':'The evidence is insufficient to name a part; a technician’s inspection and measurement are needed.'}</p>}{typeof result.next_measurement==='string' && <p><strong>{ar?'الخطوة الحاسمة التالية:':'Next decisive measurement:'}</strong> {fields.find(f=>f.id===result.next_measurement) ? (ar?fields.find(f=>f.id===result.next_measurement)?.ar:fields.find(f=>f.id===result.next_measurement)?.en) : (ar?'غير متاح — راجع فنيًا مؤهلًا':'Unavailable — consult a qualified technician')}</p>}{result.next_measurement==='port-physical' && !values['port-physical'] && <div className="panel"><strong>{ar?'ملاحظة المنفذ (اختيارية)':'Port observation (optional)'}</strong><p>{ar?'لو آمن، بص على المنفذ من برّه من غير إدخال أي أداة. اختار اللي شفته وهنعيد التحليل. لو الجهاز مبلول أو البطارية منتفخة أوقف الفحص.':'If safe, look at the port without inserting anything. Select what you saw to analyze again. Stop if wet or the battery is swollen.'}</p>{choices['port-physical'].map(c=><button className="secondary wide" key={c.value} disabled={busy} onClick={()=>{setValues({...values,'port-physical':c.value});void analyze(c.value)}}>{ar?c.ar:c.en}</button>)}</div>}{result.next_measurement==='port-physical' && values['port-physical'] && <p className="muted">{ar?'تم إرسال ملاحظتك؛ الخدمة الحالية لا تحولها إلى قياس فني وقد تطلب فحص المنفذ مجددًا.':'Your observation was sent. The current service does not treat it as a technician measurement and may still request a port inspection.'}</p>}{typeof result.next_measurement==='string' && result.next_measurement!=='port-physical' && <p className="muted">{ar?'الخطوة دي محتاجة قياس فني أو أداة خارجية؛ الهاتف لا يقدر يؤكدها من قراءة النظام وحدها.':'This step needs a technician measurement or external tool; a system reading alone cannot confirm it.'}</p>}<details><summary>{ar?'ملخص للفني':'Technician summary'}</summary><p>{ar?'ملاحظة المستخدم للمنفذ:':'User port observation:'} {choices['port-physical'].find(c=>c.value===values['port-physical'])?.[ar?'ar':'en'] || (ar?'غير متاح':'Unavailable')}</p><p>{ar?'قياسات فنية مُدخلة:':'Entered technician measurements:'} {analyzedMeasurements.length ? analyzedMeasurements.map(m=>`${fields.find(f=>f.id===m.id)?.[ar?'ar':'en'] || m.id}: ${m.value}`).join(' · ') : (ar?'لا توجد':'None')}</p><p>{ar?'قراءات النظام داعمة وليست قياسات فني. راجع القياسات والخطوة التالية قبل اتخاذ قرار إصلاح.':'System readings are supporting data, not technician measurements. Review the measurements and next step before a repair decision.'}</p></details>{result.level!=='zone'&&!validated&&<p className="error">{ar?'تعذر التحقق من دليل كافٍ للنتيجة؛ لم نعرض اسم القطعة.':'The supporting evidence could not be verified; the part name is hidden.'}</p>}</div>}
 </section></div>;
}
