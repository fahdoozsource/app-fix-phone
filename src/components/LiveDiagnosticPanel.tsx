import React, { useState } from 'react';
import { Activity, AlertCircle, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { UI_STRINGS } from '../lib/i18n';
import { runLiveHardwareScan } from '../lib/liveDiagnostic';
import type { AppLanguage, LiveDiagnosticReport } from '../types';

interface LiveDiagnosticPanelProps {
  lang: AppLanguage;
  report: LiveDiagnosticReport | null;
  onReportReady: (report: LiveDiagnosticReport) => void;
}

export const LiveDiagnosticPanel: React.FC<LiveDiagnosticPanelProps> = ({
  lang,
  report,
  onReportReady,
}) => {
  const t = UI_STRINGS[lang].liveScan;
  const [scanning, setScanning] = useState(false);
  const [stageLabel, setStageLabel] = useState('');
  const [progress, setProgress] = useState(0);
  const [portImgFailed, setPortImgFailed] = useState(false);
  const [consent, setConsent] = useState<{ resolve: (ok: boolean) => void } | null>(null);

  const handleRunScan = async () => {
    if (scanning) return;
    setScanning(true);
    setProgress(8);
    setStageLabel(
      lang === 'ar'
        ? 'طلب أذونات العتاد والمستشعرات...'
        : 'Requesting hardware & sensor permissions...',
    );
    try {
      const result = await runLiveHardwareScan(
        lang,
        (label, pct) => {
          setStageLabel(label);
          setProgress(pct);
        },
        {
          // clear permission question before the fingerprint test
          askFingerprintConsent: () =>
            new Promise<boolean>((resolve) =>
              setConsent({
                resolve: (ok) => {
                  setConsent(null);
                  resolve(ok);
                },
              }),
            ),
        },
      );
      onReportReady(result);
    } finally {
      setScanning(false);
    }
  };

  const formatSourceLabel = (source: 'Live Sensor' | 'Calculated' | 'Permission') => {
    if (source === 'Live Sensor') return t.liveSensorSource;
    if (source === 'Calculated') return t.calculatedSource;
    return t.permissionSource;
  };

  return (
    <div className="glass-panel rounded-2xl p-4 space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-sky-400 shrink-0" />
            <h2 className="font-display text-sm sm:text-base font-semibold text-white">
              {t.title}
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">{t.subtitle}</p>
        </div>

        <button
          type="button"
          id="live-scan-run"
          onClick={handleRunScan}
          disabled={scanning}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-xs font-semibold hover:from-blue-500 hover:to-sky-400 disabled:opacity-60 transition-all shadow-md shadow-blue-950/40 flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          {scanning ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>{t.scanningBtn}</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{report ? t.rerunBtn : t.startBtn}</span>
            </>
          )}
        </button>
      </div>

      {scanning && (
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="truncate">{stageLabel}</span>
            <span className="font-mono-tabular font-semibold text-sky-400">{progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-sky-400 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {consent && (
        <div className="rounded-xl p-3.5 space-y-2.5 border border-sky-400/40 bg-sky-500/10">
          <p className="text-sm font-semibold text-white">{t.fpConsentTitle}</p>
          <p className="text-xs text-slate-300 leading-relaxed">{t.fpConsentDesc}</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => consent.resolve(true)}
              className="min-h-[40px] px-4 rounded-lg bg-gradient-to-r from-blue-600 to-sky-500 text-white text-xs font-semibold"
            >
              {t.fpAllow}
            </button>
            <button
              type="button"
              onClick={() => consent.resolve(false)}
              className="min-h-[40px] px-4 rounded-lg bg-white/10 border border-white/15 text-slate-200 text-xs font-semibold"
            >
              {t.fpSkip}
            </button>
          </div>
        </div>
      )}

      {report ? (
        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 border-b border-white/10 pb-2">
            <span>
              {t.lastScan}{' '}
              <span className="font-mono-tabular text-slate-200">
                {new Date(report.scannedAt).toLocaleTimeString()}
              </span>
            </span>
            <span>
              {t.powerSource}{' '}
              <span className="font-medium text-slate-200">
                {report.isCharging === null
                  ? t.osRestricted
                  : report.isCharging
                    ? t.acCharging
                    : t.batteryPower}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {report.readings.map((reading) => {
              const statusIcon =
                reading.status === 'normal' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : reading.status === 'warning' || reading.status === 'critical' ? (
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                );

              const statusTextClass =
                reading.status === 'normal'
                  ? 'text-emerald-300'
                  : reading.status === 'warning'
                    ? 'text-amber-300'
                    : reading.status === 'critical'
                      ? 'text-rose-300'
                      : 'text-slate-400';

              return (
                <div key={reading.id} className="glass-subpanel rounded-xl p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-300 font-medium">{reading.label}</span>
                    <span className="text-[11px] text-slate-500">
                      {formatSourceLabel(reading.source)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {statusIcon}
                    <span className={`font-mono-tabular text-sm font-semibold ${statusTextClass}`}>
                      {reading.value}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">{reading.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center glass-subpanel rounded-xl p-3">
          <div className="sm:col-span-4 aspect-[4/3] rounded-lg overflow-hidden bg-slate-950">
            {!portImgFailed ? (
              <img
                src="/src/assets/images/hardware_port_inspection_1796510389043.jpg"
                alt="Macro view of smartphone USB-C charging port and battery flex connector"
                referrerPolicy="no-referrer"
                onError={() => setPortImgFailed(true)}
                className="w-full h-full object-cover opacity-85"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                USB-C
              </div>
            )}
          </div>
          <div className="sm:col-span-8 space-y-1">
            <p className="text-xs font-semibold text-white">{t.notScannedTitle}</p>
            <p className="text-xs text-slate-400 leading-relaxed">{t.notScannedDesc}</p>
          </div>
        </div>
      )}
    </div>
  );
};
