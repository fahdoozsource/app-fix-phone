import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Database,
  Loader2,
  RotateCcw,
  Wrench,
  XCircle,
} from 'lucide-react';
import { UI_STRINGS } from '../lib/i18n';
import { deviceName, localizeComponent } from '../lib/format';
import type {
  AppLanguage,
  DeviceSelection,
  LiveDiagnosticReport,
  RepairPlan,
} from '../types';

interface ResultsScreenProps {
  lang: AppLanguage;
  device: DeviceSelection;
  plan: RepairPlan;
  liveReport: LiveDiagnosticReport | null;
  completedStepNumbers: number[];
  feedbackState: 'idle' | 'saving' | 'resolved' | 'not_resolved';
  feedbackMessage: string | null;
  isSignedIn: boolean;
  firestoreSynced: boolean;
  onToggleStep: (stepNumber: number) => void;
  onSubmitFeedback: (outcome: 'resolved' | 'not_resolved') => void;
  onBackToDiagnose: () => void;
  onStartNewRepair: () => void;
  onSyncWithGoogle: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  lang,
  device,
  plan,
  liveReport,
  completedStepNumbers,
  feedbackState,
  feedbackMessage,
  isSignedIn,
  firestoreSynced,
  onToggleStep,
  onSubmitFeedback,
  onBackToDiagnose,
  onStartNewRepair,
  onSyncWithGoogle,
}) => {
  const t = UI_STRINGS[lang].results;
  const [portImgFailed, setPortImgFailed] = useState(false);

  const totalSteps = plan.steps.length;
  const completedCount = completedStepNumbers.length;
  const progressPercent = totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Main column: Diagnosis Header + Amber Safety Notice + Interactive Repair Steps */}
      <div className="lg:col-span-8 space-y-4">
        <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBackToDiagnose}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white min-h-[34px]"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
              <span>{t.backToTriage}</span>
            </button>
            <span className="font-mono-tabular text-xs font-medium text-sky-400">
              {t.matchConfidence(plan.confidence)}
            </span>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              {deviceName(device.brand, device.model)} · {localizeComponent(plan.suspectedComponent, lang)}
            </p>
            <h1 className="font-display text-lg sm:text-2xl font-bold text-white mt-1 text-balance">
              {plan.rootCause}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
              {plan.diagnosticSummary}
            </p>
          </div>

          <div className="pt-2.5 border-t border-white/10 flex items-center gap-2 text-xs text-sky-200">
            <Database className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>{plan.groundedSourceNote}</span>
          </div>
        </div>

        {/* Amber Safety Notice */}
        <div
          role="alert"
          className="bg-amber-500/12 border border-amber-400/35 rounded-2xl p-4 text-amber-100"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-display text-sm font-bold text-amber-300">
                {t.safetyNoticeTitle}
              </h2>
              <p className="text-xs sm:text-sm text-amber-100/95 leading-relaxed">
                {plan.safetyNotice}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Repair Steps & Completion Counter */}
        <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-white">{t.stepsTitle}</h2>
              <p className="text-xs text-slate-400 mt-0.5">{t.stepsSubtitle}</p>
            </div>
            <div className="text-start sm:text-end">
              <p className="font-mono-tabular text-sm font-semibold text-white">
                {t.completedCounter(completedCount, totalSteps)}
              </p>
              <p className="font-mono-tabular text-xs text-sky-400">
                {t.percentDone(progressPercent)}
              </p>
            </div>
          </div>

          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-sky-400 transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="space-y-2 pt-1">
            {plan.steps.map((step) => {
              const checked = completedStepNumbers.includes(step.stepNumber);
              return (
                <button
                  key={step.stepNumber}
                  type="button"
                  onClick={() => onToggleStep(step.stepNumber)}
                  aria-pressed={checked}
                  className={`w-full min-h-[56px] text-start rounded-xl p-3.5 border transition-all flex items-start gap-3 ${
                    checked
                      ? 'bg-emerald-500/12 border-emerald-400/40'
                      : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08]'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                        : 'bg-slate-950/70 border-white/15 text-slate-300'
                    }`}
                  >
                    {checked ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <span className="font-mono-tabular text-xs font-semibold">
                        {step.stepNumber}
                      </span>
                    )}
                  </span>

                  <div className="flex-1 min-w-0 space-y-1">
                    <p
                      className={`text-sm font-semibold ${
                        checked ? 'text-emerald-200 line-through' : 'text-white'
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {step.instruction}
                    </p>
                    {(step.toolRequired || step.verificationHint) && (
                      <p className="text-[11px] text-slate-400 pt-0.5">
                        {step.toolRequired ? `${t.toolPrefix} ${step.toolRequired}` : ''}
                        {step.toolRequired && step.verificationHint ? ' · ' : ''}
                        {step.verificationHint ? `${t.checkPrefix} ${step.verificationHint}` : ''}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right column: Feedback Buttons & Device Readings */}
      <div className="lg:col-span-4 space-y-4">
        <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3.5">
          <div>
            <h2 className="font-display text-base font-bold text-white">{t.feedbackTitle}</h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              {t.feedbackDesc(device.brand, device.model)}
            </p>
          </div>

          {feedbackState === 'resolved' ? (
            <div className="bg-emerald-500/12 border border-emerald-400/35 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t.savedTitle}</span>
              </div>
              <p className="text-xs text-emerald-100/90 leading-relaxed">{feedbackMessage}</p>
              {firestoreSynced ? (
                <p className="text-[11px] text-emerald-300">{t.syncedFirestoreNote}</p>
              ) : !isSignedIn ? (
                <button
                  type="button"
                  onClick={onSyncWithGoogle}
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg bg-white/10 border border-emerald-300/35 text-xs font-semibold text-emerald-100 hover:bg-white/15 transition-colors"
                >
                  {t.syncFirestoreBtn}
                </button>
              ) : null}
              <button
                type="button"
                onClick={onStartNewRepair}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-xs font-semibold hover:from-blue-500 hover:to-sky-400 transition-all"
              >
                {t.startAnotherBtn}
              </button>
            </div>
          ) : feedbackState === 'not_resolved' ? (
            <div className="bg-rose-500/12 border border-rose-400/35 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-rose-300 font-semibold text-sm">
                <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{t.notResolvedTitle}</span>
              </div>
              <p className="text-xs text-rose-100/90 leading-relaxed">{feedbackMessage}</p>
              <button
                type="button"
                onClick={onBackToDiagnose}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>{t.refineBtn}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
              <button
                type="button"
                disabled={feedbackState === 'saving'}
                onClick={() => onSubmitFeedback('resolved')}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-sm font-semibold hover:from-emerald-500 hover:to-teal-400 disabled:opacity-50 transition-all flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {feedbackState === 'saving' ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span>{t.resolvedBtn}</span>
              </button>

              <button
                type="button"
                disabled={feedbackState === 'saving'}
                onClick={() => onSubmitFeedback('not_resolved')}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-400/35 text-rose-200 text-sm font-semibold hover:bg-rose-500/20 disabled:opacity-50 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <XCircle className="w-4 h-4 shrink-0" />
                <span>{t.notResolvedBtn}</span>
              </button>
            </div>
          )}
        </div>

        {/* Device Readings Snapshot */}
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="aspect-[4/3] w-full bg-slate-950 relative">
            {!portImgFailed ? (
              <img
                src="/src/assets/images/hardware_port_inspection_1796510389043.jpg"
                alt="Close-up reference of smartphone USB-C port and battery ribbon connector"
                referrerPolicy="no-referrer"
                onError={() => setPortImgFailed(true)}
                className="w-full h-full object-cover opacity-85"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-500">
                <Wrench className="w-7 h-7" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#080D1B] via-transparent to-transparent" />
          </div>
          <div className="p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-sky-400 shrink-0" />
              <h3 className="font-display text-sm font-semibold text-white">
                {t.telemetrySnapshotTitle}
              </h3>
            </div>

            {liveReport ? (
              <div className="space-y-2">
                {liveReport.readings.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-2 text-xs border-b border-white/8 pb-1.5 last:border-0 last:pb-0"
                  >
                    <span className="text-slate-400">{r.label}</span>
                    <span className="font-mono-tabular font-semibold text-slate-100">
                      {r.value}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 leading-relaxed">{t.noScanSnapshot}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
