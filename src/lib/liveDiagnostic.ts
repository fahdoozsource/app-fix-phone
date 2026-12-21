import type { NativeNetwork } from './nativeHealth';
import type { AppLanguage, FaultCategory, HardwareReading, LiveDiagnosticReport } from '../types';

type State = 'verified' | 'denied' | 'unavailable';
export type ScanStageCallback = (stageLabel: string, progress: number) => void;

// Permission only proves that a stream opened, not that the hardware is healthy.
async function media(kind: 'audio' | 'video'): Promise<State> {
  if (!navigator.mediaDevices?.getUserMedia) return 'unavailable';
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ [kind]: true });
    const available = (kind === 'audio' ? stream.getAudioTracks() : stream.getVideoTracks()).length > 0;
    stream.getTracks().forEach(track => track.stop());
    return available ? 'verified' : 'unavailable';
  } catch (error) {
    return error instanceof DOMException && (error.name === 'NotAllowedError' || error.name === 'SecurityError') ? 'denied' : 'unavailable';
  }
}

export function scanScope(category?: FaultCategory, fault = '') {
  return {
    network: category === 'الشبكة والإشارة',
    battery: category === 'البطارية والشحن' || category === 'الأداء والسخونة' || category === 'المياه والرطوبة' || category === 'الجهاز لا يعمل' || category === 'اللوحة الأم',
    microphone: category === 'الصوت' && /ميكروفون|مايك|microphone|mic/i.test(fault),
    camera: category === 'الكاميرا',
    motion: category === 'الأزرار والحساسات' && /دوران|rotation/i.test(fault),
  };
}
export async function runLiveHardwareScan(lang: AppLanguage, onStage?: ScanStageCallback, category?: FaultCategory, fault = ''): Promise<LiveDiagnosticReport> {
  const scope = scanScope(category, fault);
  const ar = lang === 'ar';
  const unavailable = ar ? 'غير متاح' : 'Unavailable';
  const nav = navigator as Navigator & { getBattery?: () => Promise<{ level: number; charging: boolean }>; deviceMemory?: number };
  let batteryLevelPercent: number | null = null, isCharging: boolean | null = null;
  onStage?.(scope.battery ? (ar ? 'قراءة البطارية المتاحة...' : 'Reading available battery data...') : (ar ? 'بدء الفحص الموجّه...' : 'Starting the targeted check...'), 20);
  try {
    const b = scope.battery ? await nav.getBattery?.() : undefined;
    if (b && Number.isFinite(b.level) && b.level >= 0 && b.level <= 1) { batteryLevelPercent = Math.round(b.level * 100); isCharging = b.charging; }
  } catch { /* not available */ }
  if (scope.microphone) onStage?.(ar ? 'طلب إذن الميكروفون...' : 'Requesting microphone access...', 40);
  const micStatus = scope.microphone ? await media('audio') : 'unavailable';
  if (scope.camera) onStage?.(ar ? 'طلب إذن الكاميرا...' : 'Requesting camera access...', 65);
  const cameraStatus = scope.camera ? await media('video') : 'unavailable';
  if (scope.motion) onStage?.(ar ? 'فحص بيانات الحركة...' : 'Checking motion data...', 80);
  let motionSensorStatus: State = 'unavailable';
  const motionCtor = window.DeviceMotionEvent as (typeof DeviceMotionEvent & { requestPermission?: () => Promise<string> }) | undefined;
  if (scope.motion && motionCtor) {
    try {
      if (motionCtor.requestPermission && await motionCtor.requestPermission() !== 'granted') motionSensorStatus = 'denied';
      else motionSensorStatus = await new Promise<State>(resolve => {
        let done = false;
        const finish = (state: State) => { if (done) return; done = true; window.removeEventListener('devicemotion', handler); resolve(state); };
        const handler = (e: DeviceMotionEvent) => { if (e.acceleration?.x != null || e.accelerationIncludingGravity?.x != null || e.rotationRate?.alpha != null) finish('verified'); };
        window.addEventListener('devicemotion', handler); setTimeout(() => finish('unavailable'), 1000);
      });
    } catch { motionSensorStatus = 'denied'; }
  }
  const stateText = (s: State) => s === 'verified' ? (ar ? 'تم فتح المصدر' : 'Source opened') : s === 'denied' ? (ar ? 'الإذن مرفوض' : 'Permission denied') : unavailable;
  const reading = (id: string, label: string, value: string, status: HardwareReading['status'], detail: string): HardwareReading => ({ id, label, value, status, detail, source: 'Live Sensor' });
  const readings: HardwareReading[] = [
    reading('battery_level', ar ? 'مستوى البطارية' : 'Battery level', batteryLevelPercent === null ? unavailable : `${batteryLevelPercent}%`, batteryLevelPercent === null ? 'unavailable' : 'normal', ar ? 'المستوى فقط، وليس صحة البطارية' : 'Level only, not battery health'),
    reading('battery_health', ar ? 'صحة البطارية' : 'Battery health', unavailable, 'unavailable', ar ? 'لا يوفر النظام قياسًا موثوقًا هنا' : 'No reliable measurement exposed here'),
    reading('charging_current', ar ? 'تيار الشحن' : 'Charging current', unavailable, 'unavailable', ar ? 'يتطلب قياسًا مدعومًا أو جهاز قياس خارجي' : 'Requires a supported measurement or an external meter'),
    ...([['mic_probe', ar ? 'الميكروفون' : 'Microphone', micStatus], ['camera_probe', ar ? 'الكاميرا' : 'Camera', cameraStatus], ['motion_probe', ar ? 'الحركة' : 'Motion', motionSensorStatus]] as [string, string, State][]).map(([id,label,s]) => reading(id,label,stateText(s),s === 'verified' ? 'normal' : 'unavailable', ar ? 'توفر المصدر لا يؤكد سلامة القطعة' : 'Source availability does not prove hardware health')),
  ];
  const relevant = new Set([...(scope.battery ? ['battery_level','battery_health','charging_current'] : []), ...(scope.microphone ? ['mic_probe'] : []), ...(scope.camera ? ['camera_probe'] : []), ...(scope.motion ? ['motion_probe'] : [])]);
  const scopedReadings = readings.filter(r => relevant.has(r.id));
  onStage?.(ar ? 'اكتمل الفحص' : 'Scan complete', 100);
  return { scannedAt: new Date().toISOString(), batteryHealthPercent: null, batteryHealthLabel: unavailable, chargingCurrentMa: null, chargingCurrentLabel: unavailable, batteryLevelPercent, isCharging, voltageEstimateMv: null, micStatus, cameraStatus, motionSensorStatus, networkType: navigator.onLine ? (ar ? 'متصل' : 'Online') : (ar ? 'غير متصل' : 'Offline'), cpuCores: navigator.hardwareConcurrency || 0, deviceMemoryGb: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null, readings: scopedReadings };
}

// These are Android's connection state indicators, never signal strength or proof of hardware health.
export function networkReadings(network: NativeNetwork | null, lang: AppLanguage): HardwareReading[] {
  const ar=lang==='ar';
  const unavailable=ar?'غير متاح':'Unavailable';
  const detail=ar?'حالة النظام لحظة الفحص فقط؛ لا تحدد قوة الإشارة أو سلامة الشريحة أو سبب العطل.':'System state at check time only; it does not establish signal strength, SIM health or the fault cause.';
  const row=(id:string,label:string,value:string,available:boolean):HardwareReading=>({id,label,value,status:available?'normal':'unavailable',source:'Live Sensor',detail});
  const active=typeof network?.active==='boolean';
  const transport=network?.transport;
  const labels={wifi:ar?'واي فاي':'Wi-Fi',cellular:ar?'بيانات الهاتف':'Mobile data',vpn:'VPN',other:ar?'نوع آخر':'Other'};
  return [
    row('network_active',ar?'شبكة نشطة':'Active network',active?(network?.active?(ar?'موجودة':'Present'):(ar?'لا توجد شبكة نشطة':'No active network')):unavailable,active),
    row('network_transport',ar?'نوع الاتصال':'Connection type',transport && labels[transport] || unavailable,!!transport),
    row('network_validated',ar?'تحقق أندرويد من الإنترنت':'Android internet validation',typeof network?.validated==='boolean'?(network.validated?(ar?'تم التحقق':'Validated'):(ar?'لم يتحقق أو لم يكتمل التحقق':'Not validated or validation incomplete')):unavailable,typeof network?.validated==='boolean'),
    row('network_captive',ar?'صفحة تسجيل دخول للشبكة':'Network sign-in page',typeof network?.captivePortal==='boolean'?(network.captivePortal?(ar?'يرصدها النظام':'Detected by system'):(ar?'لم يرصدها النظام':'Not detected by system')):unavailable,typeof network?.captivePortal==='boolean'),
    row('network_signal',ar?'قوة إشارة الشريحة وسلامتها':'Cellular signal and SIM health',unavailable,false),
  ];
}
