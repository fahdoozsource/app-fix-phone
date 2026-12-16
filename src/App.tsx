import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpCircle,
  Database,
  Languages,
  LogIn,
  Smartphone,
  Wrench,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { DiagnoseScreen } from './components/DiagnoseScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeScreen } from './components/HomeScreen';
import { KnowledgeScreen } from './components/KnowledgeScreen';
import { ResultsScreen } from './components/ResultsScreen';
import {
  createDiagnosticSessionInFirestore,
  fetchPublicVerifiedFixes,
  fetchUserDiagnosticSessions,
  saveVerifiedFixToFirestore,
  signInWithGoogle,
  signOutUser,
  subscribeToAuth,
  testFirestoreConnection,
  updateDiagnosticSessionOutcome,
} from './lib/firebase';
import { UI_STRINGS } from './lib/i18n';
import { diagnoseRequest } from './lib/api';
import {
  compareSemver,
  getInstalledAppVersion,
  setInstalledAppVersion,
} from './lib/version';
import type {
  AppLanguage,
  AppScreen,
  AppVersionInfo,
  DeviceSelection,
  DiagnosticMessage,
  FaultCategory,
  LiveDiagnosticReport,
  RepairPlan,
  UserSessionRecord,
  VerifiedFixRecord,
} from './types';

function mergeFixLists(
  serverList: VerifiedFixRecord[],
  firestoreList: VerifiedFixRecord[],
): VerifiedFixRecord[] {
  const map = new Map<string, VerifiedFixRecord>();
  for (const item of serverList) {
    map.set(item.id, item);
  }
  for (const item of firestoreList) {
    if (!map.has(item.id)) {
      map.set(item.id, item);
    }
  }
  return Array.from(map.values()).sort((a, b) => (b.resolvedCount ?? 1) - (a.resolvedCount ?? 1));
}

function getInitialLanguage(): AppLanguage {
  try {
    const saved = localStorage.getItem('dooz_lang');
    if (saved === 'en' || saved === 'ar') return saved;
  } catch {
    // ignore
  }
  return 'ar';
}

function DooZAppContent() {
  const [lang, setLang] = useState<AppLanguage>(getInitialLanguage);
  // توكن جلسة التشخيص من الـ Worker (بيحدد حصة التشخيص اليومية بدل العدّاد القديم)
  const brainSession = useRef('');
  const [screen, setScreen] = useState<AppScreen>('home');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [installedVersion, setInstalledVersion] = useState<string>(getInstalledAppVersion);
  const [versionInfo, setVersionInfo] = useState<AppVersionInfo | null>(null);
  const [updateDismissed, setUpdateDismissed] = useState(false);
  const [justUpdatedNotice, setJustUpdatedNotice] = useState(false);

  const [verifiedFixes, setVerifiedFixes] = useState<VerifiedFixRecord[]>([]);
  const [totalResolvedCases, setTotalResolvedCases] = useState(0);
  const [userSessions, setUserSessions] = useState<UserSessionRecord[]>([]);

  const [device, setDevice] = useState<DeviceSelection>({
    brand: 'Apple',
    model: 'iPhone 14 Pro',
    faultCategory: 'Power & Charging',
    faultDescription: '',
  });

  const [messages, setMessages] = useState<DiagnosticMessage[]>([]);
  const [liveReport, setLiveReport] = useState<LiveDiagnosticReport | null>(null);
  const [suspectedComponent, setSuspectedComponent] = useState('');
  const [confidence, setConfidence] = useState(45);
  const [readyForPlan, setReadyForPlan] = useState(false);
  const [matchedFixIds, setMatchedFixIds] = useState<string[]>([]);
  const [loadingChat, setLoadingChat] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [repairPlan, setRepairPlan] = useState<RepairPlan | null>(null);
  const [completedStepNumbers, setCompletedStepNumbers] = useState<number[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [feedbackState, setFeedbackState] = useState<
    'idle' | 'saving' | 'resolved' | 'not_resolved'
  >('idle');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [firestoreSynced, setFirestoreSynced] = useState(false);
  const [pendingFirestoreFix, setPendingFirestoreFix] = useState<{
    brand: string;
    model: string;
    faultCategory: string;
    faultDescription: string;
    rootCause: string;
    safetyNotice: string;
    diagnosticSummary: string;
    steps: string[];
  } | null>(null);

  const t = UI_STRINGS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('dooz_lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const checkRemoteVersion = useCallback(async (currentVer: string) => {
    try {
      const res = await fetch(`/api/app-version?current=${encodeURIComponent(currentVer)}`);
      if (!res.ok) return;
      const data = (await res.json()) as AppVersionInfo;
      const newer = compareSemver(data.latestVersion, currentVer) > 0;
      setVersionInfo({
        ...data,
        currentVersion: currentVer,
        updateAvailable: newer,
      });
    } catch (err) {
      console.error('Version check failed:', err);
    }
  }, []);

  const refreshKnowledge = useCallback(async () => {
    try {
      const [serverRes, firestoreFixes] = await Promise.all([
        fetch('/api/knowledge').then((r) => (r.ok ? r.json() : { fixes: [] })),
        fetchPublicVerifiedFixes().catch(() => [] as VerifiedFixRecord[]),
      ]);
      const serverFixes: VerifiedFixRecord[] = Array.isArray(serverRes?.fixes)
        ? serverRes.fixes
        : [];
      const merged = mergeFixLists(serverFixes, firestoreFixes);
      setVerifiedFixes(merged);
      const total = merged.reduce((sum, item) => sum + (item.resolvedCount ?? 1), 0);
      setTotalResolvedCases(total);
    } catch (err) {
      console.error('Failed to load repair memory:', err);
    }
  }, []);

  useEffect(() => {
    void testFirestoreConnection();
    const unsub = subscribeToAuth((nextUser, ready) => {
      setUser(nextUser);
      setAuthReady(ready);
    });
    void refreshKnowledge();
    void checkRemoteVersion(installedVersion);
    return () => unsub();
  }, [refreshKnowledge, checkRemoteVersion, installedVersion]);

  useEffect(() => {
    if (!authReady || !user) {
      setUserSessions([]);
      return;
    }
    void fetchUserDiagnosticSessions(user.uid)
      .then((sessions) => setUserSessions(sessions))
      .catch((err) => console.error('Failed to fetch user sessions:', err));
  }, [authReady, user]);

  // Auto-sync any pending resolved fix once user signs in with Google
  useEffect(() => {
    if (!user || !user.emailVerified || !pendingFirestoreFix) return;
    const payload = pendingFirestoreFix;
    setPendingFirestoreFix(null);
    void saveVerifiedFixToFirestore(payload)
      .then((id) => {
        if (id) {
          setFirestoreSynced(true);
          void refreshKnowledge();
        }
      })
      .catch((err) => console.error('Deferred Firestore sync error:', err));
  }, [user, pendingFirestoreFix, refreshKnowledge]);

  const handleToggleLanguage = () => {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  const handleApplyAppUpdate = async () => {
    if (!versionInfo) return;
    setInstalledAppVersion(versionInfo.latestVersion);
    setInstalledVersion(versionInfo.latestVersion);
    setVersionInfo((prev) =>
      prev
        ? {
            ...prev,
            currentVersion: prev.latestVersion,
            updateAvailable: false,
          }
        : null,
    );
    setJustUpdatedNotice(true);
    await refreshKnowledge();
    setTimeout(() => setJustUpdatedNotice(false), 4500);
  };

  const callDiagnosticAgent = useCallback(
    async (
      targetDevice: DeviceSelection,
      nextHistory: DiagnosticMessage[],
      reportOverride?: LiveDiagnosticReport | null,
      langOverride?: AppLanguage,
    ) => {
      const activeLang = langOverride ?? lang;
      setLoadingChat(true);
      setChatError(null);
      try {
        const res = await diagnoseRequest('chat', {
          device: targetDevice,
          history: nextHistory,
          liveReport: reportOverride !== undefined ? reportOverride : liveReport,
          clientVerifiedFixes: verifiedFixes.slice(0, 20),
          language: activeLang,
          sessionId: brainSession.current,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Diagnostic agent failed to respond.');
        }

        if (typeof data.sessionId === 'string' && data.sessionId) brainSession.current = data.sessionId;

        const agentMsg: DiagnosticMessage = {
          id: `agent_${Date.now()}`,
          role: 'agent',
          text: data.reply,
          timestamp: new Date().toISOString(),
          quickReplies: data.quickReplies,
          suspectedComponent: data.suspectedComponent,
          confidence: data.confidence,
          matchedFixIds: data.matchedFixIds,
        };

        setMessages([...nextHistory, agentMsg]);
        setSuspectedComponent(data.suspectedComponent || targetDevice.faultCategory);
        setConfidence(typeof data.confidence === 'number' ? data.confidence : 60);
        setReadyForPlan(Boolean(data.readyForPlan));
        if (Array.isArray(data.matchedFixIds)) {
          setMatchedFixIds(data.matchedFixIds);
        }
      } catch (err) {
        setChatError(err instanceof Error ? err.message : 'Unable to reach diagnostic engine.');
      } finally {
        setLoadingChat(false);
      }
    },
    [lang, liveReport, verifiedFixes],
  );

  const handleStartDiagnosis = (selection: DeviceSelection) => {
    brainSession.current = '';
    setDevice(selection);
    setMessages([]);
    setRepairPlan(null);
    setCompletedStepNumbers([]);
    setActiveSessionId(null);
    setFeedbackState('idle');
    setFeedbackMessage(null);
    setFirestoreSynced(false);
    setPendingFirestoreFix(null);
    setSuspectedComponent(selection.faultCategory);
    setConfidence(45);
    setReadyForPlan(false);
    setMatchedFixIds([]);
    setScreen('diagnose');
    void callDiagnosticAgent(selection, [], liveReport, lang);
  };

  const handleSendMessage = (text: string) => {
    const userMsg: DiagnosticMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    void callDiagnosticAgent(device, nextHistory);
  };

  const handleLiveReportReady = (report: LiveDiagnosticReport) => {
    setLiveReport(report);
    const summaryText =
      lang === 'ar'
        ? `اكتمل الفحص المباشر للعتاد: البطارية ${
            report.batteryHealthPercent !== null
              ? `${report.batteryHealthPercent}%`
              : report.batteryHealthLabel
          }، تيار الشحن ${report.chargingCurrentLabel}، الميكروفون ${report.micStatus}، الكاميرا ${report.cameraStatus}، المستشعر ${report.motionSensorStatus}.`
        : `Completed live hardware scan: Battery ${
            report.batteryHealthPercent !== null
              ? `${report.batteryHealthPercent}%`
              : report.batteryHealthLabel
          }, Charging ${report.chargingCurrentLabel}, Mic ${report.micStatus}, Camera ${report.cameraStatus}, IMU ${report.motionSensorStatus}.`;
    const scanMsg: DiagnosticMessage = {
      id: `scan_${Date.now()}`,
      role: 'user',
      text: summaryText,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, scanMsg];
    setMessages(nextHistory);
    void callDiagnosticAgent(device, nextHistory, report);
  };

  const handleGeneratePlan = async () => {
    setLoadingPlan(true);
    setChatError(null);
    try {
      const res = await diagnoseRequest('plan', {
        device,
        history: messages,
        liveReport,
        clientVerifiedFixes: verifiedFixes.slice(0, 20),
        language: lang,
        sessionId: brainSession.current,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not compile repair steps.');
      }

      const plan = data as RepairPlan;
      setRepairPlan(plan);
      setCompletedStepNumbers([]);
      setFeedbackState('idle');
      setFeedbackMessage(null);
      setFirestoreSynced(false);
      setScreen('results');

      if (user && user.emailVerified) {
        const createdId = await createDiagnosticSessionInFirestore({
          brand: device.brand,
          model: device.model,
          faultDescription: device.faultDescription,
          rootCause: plan.rootCause,
          safetyNotice: plan.safetyNotice,
          totalSteps: plan.steps.length,
        }).catch(() => null);
        setActiveSessionId(createdId);
      }
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Failed to generate repair plan.');
    } finally {
      setLoadingPlan(false);
    }
  };

  const handleToggleStep = (stepNumber: number) => {
    setCompletedStepNumbers((prev) =>
      prev.includes(stepNumber)
        ? prev.filter((n) => n !== stepNumber)
        : [...prev, stepNumber].sort((a, b) => a - b),
    );
  };

  const handleSubmitFeedback = async (outcome: 'resolved' | 'not_resolved') => {
    if (!repairPlan) return;
    setFeedbackState('saving');

    try {
      const stepStrings = repairPlan.steps.map((s) => `${s.title}: ${s.instruction}`);
      const res = await fetch('/api/knowledge/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand: device.brand,
          model: device.model,
          faultCategory: device.faultCategory,
          faultDescription: device.faultDescription,
          rootCause: repairPlan.rootCause,
          safetyNotice: repairPlan.safetyNotice,
          diagnosticSummary: repairPlan.diagnosticSummary,
          steps: stepStrings,
          outcome,
          matchedFixIds: repairPlan.groundedFromFixIds,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save repair outcome.');
      }

      const firestorePayload = {
        brand: device.brand,
        model: device.model,
        faultCategory: device.faultCategory,
        faultDescription: device.faultDescription,
        rootCause: repairPlan.rootCause,
        safetyNotice: repairPlan.safetyNotice,
        diagnosticSummary: repairPlan.diagnosticSummary,
        steps: stepStrings,
      };

      let savedToFirestore = false;
      if (user && user.emailVerified) {
        if (outcome === 'resolved') {
          const fixId = await saveVerifiedFixToFirestore(firestorePayload).catch(() => null);
          savedToFirestore = Boolean(fixId);
        }
        if (activeSessionId) {
          await updateDiagnosticSessionOutcome(activeSessionId, {
            outcome,
            completedSteps: completedStepNumbers.length,
            totalSteps: repairPlan.steps.length,
            rootCause: repairPlan.rootCause,
            safetyNotice: repairPlan.safetyNotice,
          }).catch((err) => console.error('Firestore session update note:', err));
        }
        void fetchUserDiagnosticSessions(user.uid).then(setUserSessions).catch(() => undefined);
      } else if (outcome === 'resolved') {
        setPendingFirestoreFix(firestorePayload);
      }

      setFirestoreSynced(savedToFirestore);
      await refreshKnowledge();
      setFeedbackState(outcome);
      setFeedbackMessage(
        outcome === 'resolved'
          ? lang === 'ar'
            ? `تم حفظ الإصلاح المعتمد لجهاز ${device.brand} ${device.model} لتدريب التشخيصات القادمة وتفادي الردود العامة.`
            : `Verified fix for ${device.brand} ${device.model} saved to Repair Memory to train future diagnostics.`
          : lang === 'ar'
            ? 'تم تسجيل أن المشكلة لم تحل لتوجيه الفحوصات القادمة نحو أسباب عتاد أعمق.'
            : 'Marked as not resolved. Future sessions will weight deeper hardware root causes higher.',
      );
    } catch (err) {
      setFeedbackState('idle');
      setChatError(err instanceof Error ? err.message : 'Unable to save feedback.');
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google sign-in error:', err);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch (err) {
      console.error('Sign-out error:', err);
    }
  };

  const handleUseFixAsTemplate = (fix: VerifiedFixRecord) => {
    const validCategories: FaultCategory[] = [
      'Power & Charging',
      'Battery & Thermal',
      'Display & Touch',
      'Audio & Mic',
      'Camera & Sensors',
      'Network & Connectivity',
      'Boot & Firmware',
      'Other',
    ];
    const matchedCat = validCategories.includes(fix.faultCategory as FaultCategory)
      ? (fix.faultCategory as FaultCategory)
      : 'Power & Charging';
    handleStartDiagnosis({
      brand: fix.brand,
      model: fix.model,
      faultCategory: matchedCat,
      faultDescription: fix.faultDescription,
    });
  };

  const handleStartNewRepair = () => {
    setMessages([]);
    setRepairPlan(null);
    setCompletedStepNumbers([]);
    setFeedbackState('idle');
    setFeedbackMessage(null);
    setFirestoreSynced(false);
    setPendingFirestoreFix(null);
    setScreen('home');
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-100 pb-20 md:pb-6">
      {/* Dark Glassmorphic Header */}
      <header className="bg-[#070B17]/95 border-b border-white/10 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="font-display text-sm sm:text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            DooZ FIX PHONE
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
            <button
              type="button"
              onClick={() => setScreen('home')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                screen === 'home'
                  ? 'border-sky-400 text-white font-semibold'
                  : 'border-transparent hover:text-slate-200'
              }`}
            >
              {t.nav.intake}
            </button>
            <button
              type="button"
              onClick={() => {
                if (messages.length === 0) {
                  handleStartDiagnosis(device);
                } else {
                  setScreen('diagnose');
                }
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                screen === 'diagnose'
                  ? 'border-sky-400 text-white font-semibold'
                  : 'border-transparent hover:text-slate-200'
              }`}
            >
              {t.nav.diagnose}
            </button>
            {repairPlan && (
              <button
                type="button"
                onClick={() => setScreen('results')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  screen === 'results'
                    ? 'border-sky-400 text-white font-semibold'
                    : 'border-transparent hover:text-slate-200'
                }`}
              >
                {t.nav.results}
              </button>
            )}
            <button
              type="button"
              onClick={() => setScreen('knowledge')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                screen === 'knowledge'
                  ? 'border-sky-400 text-white font-semibold'
                  : 'border-transparent hover:text-slate-200'
              }`}
            >
              {t.nav.memory}
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleLanguage}
              aria-label={t.nav.langToggleAria}
              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-white/5 border border-white/12 text-xs font-semibold text-sky-300 hover:bg-white/10 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Languages className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => setScreen('knowledge')}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-white/8 border border-white/12 text-slate-100 text-xs font-semibold hover:bg-white/15 transition-colors whitespace-nowrap shrink-0 max-w-[130px] truncate"
              >
                {user.displayName || user.email || t.nav.account}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-gradient-to-r from-blue-600 to-sky-500 text-white text-xs font-semibold hover:from-blue-500 hover:to-sky-400 transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>{t.nav.signIn}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Compact Glassmorphic Workspace */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 py-4 sm:py-5 space-y-4">
        {/* Remote Version Check Prompt */}
        {versionInfo?.updateAvailable && !updateDismissed && (
          <div className="glass-panel rounded-2xl p-3.5 sm:p-4 border border-sky-400/35 bg-gradient-to-r from-blue-950/60 via-slate-900/70 to-sky-950/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <ArrowUpCircle className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="font-display text-xs sm:text-sm font-semibold text-white">
                  {t.update.title}
                </p>
                <p className="font-mono-tabular text-[11px] text-sky-300 mt-0.5">
                  {t.update.subtitle(versionInfo.currentVersion, versionInfo.latestVersion)}
                </p>
                <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                  {lang === 'ar' ? versionInfo.releaseNotesAr : versionInfo.releaseNotesEn}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleApplyAppUpdate}
                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-xs font-semibold hover:from-blue-500 hover:to-sky-400 transition-all whitespace-nowrap"
              >
                {t.update.updateNow}
              </button>
              <button
                type="button"
                onClick={() => setUpdateDismissed(true)}
                aria-label={t.update.dismiss}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 text-xs font-medium hover:bg-white/10 transition-colors flex items-center gap-1 whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5 shrink-0" />
                <span>{t.update.dismiss}</span>
              </button>
            </div>
          </div>
        )}

        {justUpdatedNotice && (
          <div className="glass-panel rounded-xl px-4 py-2.5 border border-emerald-400/35 text-xs font-medium text-emerald-300">
            {t.update.upToDate(installedVersion)}
          </div>
        )}

        {screen === 'home' && (
          <HomeScreen
            lang={lang}
            initialSelection={device}
            verifiedFixes={verifiedFixes}
            totalResolvedCases={totalResolvedCases}
            onStartDiagnosis={handleStartDiagnosis}
            onOpenKnowledge={() => setScreen('knowledge')}
          />
        )}

        {screen === 'diagnose' && (
          <DiagnoseScreen
            lang={lang}
            device={device}
            messages={messages}
            liveReport={liveReport}
            suspectedComponent={suspectedComponent}
            confidence={confidence}
            readyForPlan={readyForPlan}
            matchedFixIds={matchedFixIds}
            loadingChat={loadingChat}
            loadingPlan={loadingPlan}
            errorMessage={chatError}
            onSendMessage={handleSendMessage}
            onLiveReportReady={handleLiveReportReady}
            onGeneratePlan={handleGeneratePlan}
            onBackHome={() => setScreen('home')}
          />
        )}

        {screen === 'results' && repairPlan && (
          <ResultsScreen
            lang={lang}
            device={device}
            plan={repairPlan}
            liveReport={liveReport}
            completedStepNumbers={completedStepNumbers}
            feedbackState={feedbackState}
            feedbackMessage={feedbackMessage}
            isSignedIn={Boolean(user)}
            firestoreSynced={firestoreSynced}
            onToggleStep={handleToggleStep}
            onSubmitFeedback={handleSubmitFeedback}
            onBackToDiagnose={() => setScreen('diagnose')}
            onStartNewRepair={handleStartNewRepair}
            onSyncWithGoogle={handleSignIn}
          />
        )}

        {screen === 'knowledge' && (
          <KnowledgeScreen
            lang={lang}
            appVersion={installedVersion}
            verifiedFixes={verifiedFixes}
            userSessions={userSessions}
            user={user}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onUseFixAsTemplate={handleUseFixAsTemplate}
          />
        )}
      </main>

      {/* Mobile Bottom Glassmorphic Thumb Bar (<= 15% mobile viewport) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#070B17]/96 border-t border-white/10 pb-safe"
      >
        <div className={`grid ${repairPlan ? 'grid-cols-4' : 'grid-cols-3'} h-14 items-center`}>
          <button
            type="button"
            onClick={() => setScreen('home')}
            className={`h-full flex flex-col items-center justify-center gap-0.5 ${
              screen === 'home' ? 'text-sky-400 font-semibold' : 'text-slate-400'
            }`}
          >
            <Smartphone className="w-5 h-5" />
            <span className="text-[10px] tracking-tight">{t.nav.intake}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (messages.length === 0) {
                handleStartDiagnosis(device);
              } else {
                setScreen('diagnose');
              }
            }}
            className={`h-full flex flex-col items-center justify-center gap-0.5 ${
              screen === 'diagnose' ? 'text-sky-400 font-semibold' : 'text-slate-400'
            }`}
          >
            <Activity className="w-5 h-5" />
            <span className="text-[10px] tracking-tight">{t.nav.diagnose}</span>
          </button>

          {repairPlan && (
            <button
              type="button"
              onClick={() => setScreen('results')}
              className={`h-full flex flex-col items-center justify-center gap-0.5 ${
                screen === 'results' ? 'text-sky-400 font-semibold' : 'text-slate-400'
              }`}
            >
              <Wrench className="w-5 h-5" />
              <span className="text-[10px] tracking-tight">{t.nav.results}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setScreen('knowledge')}
            className={`h-full flex flex-col items-center justify-center gap-0.5 ${
              screen === 'knowledge' ? 'text-sky-400 font-semibold' : 'text-slate-400'
            }`}
          >
            <Database className="w-5 h-5" />
            <span className="text-[10px] tracking-tight">{t.nav.memory}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <DooZAppContent />
    </ErrorBoundary>
  );
}
