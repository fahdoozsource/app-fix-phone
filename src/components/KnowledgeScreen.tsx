import React, { useState } from 'react';
import { CheckCircle2, Database, LogIn, LogOut, Search, XCircle } from 'lucide-react';
import type { User } from 'firebase/auth';
import { UI_STRINGS } from '../lib/i18n';
import { deviceName, localizeComponent } from '../lib/format';
import type { AppLanguage, UserSessionRecord, VerifiedFixRecord } from '../types';

interface KnowledgeScreenProps {
  lang: AppLanguage;
  appVersion: string;
  verifiedFixes: VerifiedFixRecord[];
  userSessions: UserSessionRecord[];
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onUseFixAsTemplate: (fix: VerifiedFixRecord) => void;
}

export const KnowledgeScreen: React.FC<KnowledgeScreenProps> = ({
  lang,
  appVersion,
  verifiedFixes,
  userSessions,
  user,
  onSignIn,
  onSignOut,
  onUseFixAsTemplate,
}) => {
  const t = UI_STRINGS[lang].knowledge;
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');

  const brands = ['All', ...Array.from(new Set(verifiedFixes.map((f) => f.brand)))];

  const filteredFixes = verifiedFixes.filter((fix) => {
    const matchesBrand = selectedBrand === 'All' || fix.brand === selectedBrand;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      `${fix.brand} ${fix.model} ${fix.faultCategory} ${fix.faultDescription} ${fix.rootCause}`
        .toLowerCase()
        .includes(q);
    return matchesBrand && matchesSearch;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Main column: Saved Verified Fixes */}
      <div className="lg:col-span-8 space-y-4">
        <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-sky-400 shrink-0" />
                <h1 className="font-display text-base sm:text-lg font-bold text-white">
                  {t.title}
                </h1>
              </div>
              <p className="text-xs text-slate-400 mt-1">{t.subtitle}</p>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-sky-400 whitespace-nowrap">
              {t.playbooksCount(verifiedFixes.length)}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full min-h-[44px] ps-10 pe-3.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-400/70"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {brands.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setSelectedBrand(b)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
                    selectedBrand === b
                      ? 'bg-gradient-to-r from-blue-600 to-sky-500 border-sky-400/50 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {b === 'All' ? t.allBrands : b}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {filteredFixes.length === 0 ? (
            <div className="glass-panel rounded-2xl p-6 text-center text-sm text-slate-400">
              {t.emptyFilter}
            </div>
          ) : (
            filteredFixes.map((fix) => (
              <div key={fix.id} className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-400">
                      {deviceName(fix.brand, fix.model)} · {localizeComponent(fix.faultCategory, lang)}
                    </p>
                    <h2 className="font-display text-sm sm:text-base font-bold text-white mt-0.5">
                      {fix.rootCause}
                    </h2>
                  </div>
                  <div className="text-end shrink-0">
                    <p className="font-mono-tabular text-xs font-semibold text-emerald-400">
                      {t.resolvedCount(fix.resolvedCount)}
                    </p>
                    {typeof fix.notResolvedCount === 'number' && fix.notResolvedCount > 0 && (
                      <p className="font-mono-tabular text-[11px] text-slate-400">
                        {t.unresolvedCount(fix.notResolvedCount)}
                      </p>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {t.symptomPrefix} {fix.faultDescription}
                </p>

                <div className="glass-subpanel rounded-xl p-3 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-200">
                    {t.verifiedStepsCount(fix.steps.length)}
                  </p>
                  <ol className="list-decimal list-inside space-y-1 text-xs text-slate-300">
                    {fix.steps.slice(0, 3).map((step, i) => (
                      <li key={i} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-[11px] text-slate-400">
                    {t.sourceLabel}{' '}
                    {fix.source === 'firestore'
                      ? t.sourceFirestore
                      : fix.source === 'community'
                        ? t.sourceCommunity
                        : t.sourceBaseline}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUseFixAsTemplate(fix)}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-200 text-xs font-semibold hover:bg-sky-500/25 transition-colors whitespace-nowrap"
                  >
                    {t.diagnoseSimilarBtn}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right column: Firestore Auth & Sessions */}
      <div className="lg:col-span-4 space-y-4">
        <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm sm:text-base font-bold text-white">
              {t.cloudLogTitle}
            </h2>
            <span className="font-mono-tabular text-[11px] text-slate-400">
              {t.appVersionLabel} v{appVersion}
            </span>
          </div>

          {user ? (
            <div className="space-y-3">
              <div className="text-xs text-slate-300">
                {t.signedInAs}{' '}
                <span className="font-semibold text-white">{user.email || user.displayName}</span>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-200 text-xs font-semibold hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>{t.signOutBtn}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-slate-300 leading-relaxed">{t.signInDesc}</p>
              <button
                type="button"
                onClick={onSignIn}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-xs font-semibold hover:from-blue-500 hover:to-sky-400 transition-all flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>{t.signInGoogleBtn}</span>
              </button>
            </div>
          )}
        </div>

        {user && (
          <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-white">
                {t.recentSessionsTitle}
              </h3>
              <span className="font-mono-tabular text-xs text-slate-400">
                {t.sessionsTotal(userSessions.length)}
              </span>
            </div>
            {userSessions.length === 0 ? (
              <p className="text-xs text-slate-400">{t.noSessions}</p>
            ) : (
              <div className="divide-y divide-white/10">
                {userSessions.map((sess) => (
                  <div key={sess.id} className="py-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white truncate">
                        {deviceName(sess.brand, sess.model)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium shrink-0">
                        {sess.outcome === 'resolved' ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-300">{t.outcomeResolved}</span>
                          </>
                        ) : sess.outcome === 'not_resolved' ? (
                          <>
                            <XCircle className="w-3 h-3 text-rose-400" />
                            <span className="text-rose-300">{t.outcomeNotResolved}</span>
                          </>
                        ) : (
                          <span className="text-slate-400">{t.outcomeInProgress}</span>
                        )}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 line-clamp-1">{sess.rootCause}</p>
                    <p className="font-mono-tabular text-[11px] text-slate-500">
                      {t.stepsProgress(sess.completedSteps, sess.totalSteps)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
