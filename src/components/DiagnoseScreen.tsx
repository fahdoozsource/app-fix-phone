import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Database,
  Loader2,
  Send,
  Wrench,
} from 'lucide-react';
import { FAULT_I18N, UI_STRINGS } from '../lib/i18n';
import { deviceName, localizeComponent } from '../lib/format';
import { LiveDiagnosticPanel } from './LiveDiagnosticPanel';
import type {
  AppLanguage,
  DeviceSelection,
  DiagnosticMessage,
  LiveDiagnosticReport,
} from '../types';

interface DiagnoseScreenProps {
  lang: AppLanguage;
  device: DeviceSelection;
  messages: DiagnosticMessage[];
  liveReport: LiveDiagnosticReport | null;
  suspectedComponent: string;
  confidence: number;
  readyForPlan: boolean;
  matchedFixIds: string[];
  loadingChat: boolean;
  loadingPlan: boolean;
  chatEnded: boolean;
  errorMessage: string | null;
  onSendMessage: (text: string) => void;
  onNewDiagnosis: () => void;
  onLiveReportReady: (report: LiveDiagnosticReport) => void;
  onGeneratePlan: () => void;
  onBackHome: () => void;
}

export const DiagnoseScreen: React.FC<DiagnoseScreenProps> = ({
  lang,
  device,
  messages,
  liveReport,
  suspectedComponent,
  confidence,
  readyForPlan,
  matchedFixIds,
  loadingChat,
  loadingPlan,
  chatEnded,
  errorMessage,
  onSendMessage,
  onNewDiagnosis,
  onLiveReportReady,
  onGeneratePlan,
  onBackHome,
}) => {
  const t = UI_STRINGS[lang].diagnose;
  const faultLabel = FAULT_I18N[lang][device.faultCategory]?.label ?? device.faultCategory;

  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'auto', block: 'nearest' });
  }, [messages.length, loadingChat]);

  const lastAgentMessage = [...messages].reverse().find((m) => m.role === 'agent');
  const quickReplies = lastAgentMessage?.quickReplies ?? [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loadingChat) return;
    setInput('');
    onSendMessage(trimmed);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Main column: Step-by-step Conversational Triage */}
      <div className="lg:col-span-7 glass-panel rounded-2xl flex flex-col overflow-hidden">
        {/* Session Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white mb-1 min-h-[30px]"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
              <span>{t.changeDevice}</span>
            </button>
            <h1 className="font-display text-base sm:text-lg font-bold text-white truncate">
              {deviceName(device.brand, device.model)}
            </h1>
            <p className="text-xs text-slate-400 truncate">
              {faultLabel} · {device.faultDescription}
            </p>
          </div>

          <div className="text-end shrink-0">
            <p className="text-[11px] text-slate-400">{t.suspectedModule}</p>
            <p className="text-xs font-semibold text-white truncate max-w-[190px]">
              {suspectedComponent ? localizeComponent(suspectedComponent, lang) : faultLabel}
            </p>
            <p className="font-mono-tabular text-xs font-medium text-sky-400">
              {t.confidenceLabel(confidence)}
            </p>
          </div>
        </div>

        {/* Grounded Memory Notice */}
        {matchedFixIds.length > 0 && (
          <div className="px-4 sm:px-5 py-2 bg-sky-500/10 border-b border-white/10 flex items-center gap-2 text-xs text-sky-200">
            <Database className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>{t.groundedNotice(matchedFixIds.length)}</span>
          </div>
        )}

        {/* Chat Stream */}
        <div className="p-4 space-y-3.5 min-h-[260px] max-h-[400px] overflow-y-auto bg-slate-950/40">
          {messages.map((msg) => {
            const isAgent = msg.role === 'agent';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isAgent ? 'items-start' : 'items-end'}`}
              >
                <span className="text-[11px] text-slate-400 mb-1 px-1">
                  {isAgent ? t.agentName : t.userName} ·{' '}
                  <span className="font-mono-tabular">
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </span>
                <div
                  className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    isAgent
                      ? 'bg-slate-900/90 border border-white/10 text-slate-100'
                      : 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-md shadow-blue-950/50'
                  }`}
                >
                  {msg.text
                    .split(/\n\s*\n/)
                    .filter((block) => block.trim())
                    .map((block, bi) => (
                      <p
                        key={bi}
                        dir="auto"
                        className={`whitespace-pre-line break-words ${bi > 0 ? 'mt-3' : ''}`}
                      >
                        {block.trim()}
                      </p>
                    ))}
                </div>
              </div>
            );
          })}

          {loadingChat && (
            <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/90 border border-white/10 rounded-2xl px-4 py-2.5 w-fit">
              <Loader2 className="w-4 h-4 animate-spin text-sky-400 shrink-0" />
              <span>{t.analyzing}</span>
            </div>
          )}

          {errorMessage && (
            <div className="bg-rose-500/15 border border-rose-400/35 rounded-xl p-3 flex items-start gap-2.5 text-xs text-rose-200">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <p>{errorMessage}</p>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Quick Reply Tap Bar + Input */}
        <div className="p-4 border-t border-white/10 bg-slate-950/55 space-y-2.5">
          {quickReplies.length > 0 && !loadingChat && !chatEnded && (
            <div className="flex flex-wrap gap-1.5">
              {quickReplies.map((reply) => (
                <button
                  key={reply}
                  type="button"
                  onClick={() => onSendMessage(reply)}
                  className="min-h-[42px] px-3 py-1.5 rounded-xl bg-white/5 border border-white/12 text-xs font-medium text-slate-100 hover:bg-sky-500/20 hover:border-sky-400/50 transition-colors text-start"
                >
                  {reply}
                </button>
              ))}
            </div>
          )}

          {chatEnded ? (
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3.5 space-y-2.5 text-center">
              <p className="text-sm text-amber-100">{t.chatEnded}</p>
              <button
                type="button"
                onClick={onNewDiagnosis}
                className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-sm font-semibold"
              >
                {t.newDiagnosisBtn}
              </button>
            </div>
          ) : (
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loadingChat}
              placeholder={t.inputPlaceholder}
              maxLength={300}
              className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-400/70"
            />
            <button
              type="submit"
              disabled={!input.trim() || loadingChat}
              aria-label={t.sendAria}
              className="min-h-[44px] min-w-[44px] px-3.5 rounded-xl bg-white/10 border border-white/15 text-white hover:bg-white/20 disabled:opacity-40 transition-colors flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4 rtl:-scale-x-100" />
            </button>
          </form>
          )}

          <button
            type="button"
            onClick={onGeneratePlan}
            disabled={loadingPlan || loadingChat}
            className={`w-full min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${
              readyForPlan
                ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white hover:from-blue-500 hover:to-sky-400 shadow-lg shadow-blue-950/60'
                : 'bg-white/5 text-slate-200 border border-white/10 hover:bg-white/10'
            } disabled:opacity-50`}
          >
            {loadingPlan ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>{t.compilingPlan}</span>
              </>
            ) : (
              <>
                <Wrench className="w-4 h-4 shrink-0" />
                <span>{readyForPlan ? t.viewPlanReady : t.skipToPlan}</span>
                <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              document.getElementById('live-scan-panel')?.scrollIntoView({ block: 'start' });
              document.getElementById('live-scan-run')?.click();
            }}
            className="w-full min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold bg-sky-500/15 text-sky-200 border border-sky-400/30 hover:bg-sky-500/25 transition-colors flex items-center justify-center gap-2"
          >
            <Activity className="w-4 h-4 shrink-0" />
            <span>{t.runRealScan}</span>
          </button>
        </div>
      </div>

      {/* Right column: Hardware Telemetry Scan */}
      <div className="lg:col-span-5" id="live-scan-panel">
        <LiveDiagnosticPanel lang={lang} report={liveReport} onReportReady={onLiveReportReady} />
      </div>
    </div>
  );
};
