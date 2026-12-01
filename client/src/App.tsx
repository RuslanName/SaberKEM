import { useCallback, useMemo, useState } from 'react';
import { Flame, ShieldCheck, Sparkles } from 'lucide-react';

import type { KemMode } from './api';
import {
  postCoursework,
  type CourseworkResult,
} from './api';
import { BenchmarkPanel } from './components/BenchmarkPanel';
import { HeroPanel } from './components/HeroPanel';
import { KemOperationsPanel } from './components/KemOperationsPanel';
import { TracePanel } from './components/TracePanel';
import type { TraceEntry } from './types/trace';
import {
  modeMathParams,
  modeOrder,
  truncateLongValue,
} from './utils/kem-ui';
import { buildCourseworkView } from './utils/coursework-ui';

export function App() {
  const [mode, setMode] = useState<KemMode>('saber');
  const [showLongValues, setShowLongValues] = useState(false);
  const [reportMode, setReportMode] = useState(false);
  const [pk, setPk] = useState('');
  const [sk, setSk] = useState('');
  const [ct, setCt] = useState('');
  const [ssEnc, setSsEnc] = useState('');
  const [ssDec, setSsDec] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [traceKeygen, setTraceKeygen] = useState<TraceEntry | null>(null);
  const [traceEnc, setTraceEnc] = useState<TraceEntry | null>(null);
  const [traceDec, setTraceDec] = useState<TraceEntry | null>(null);
  const [courseworkResult, setCourseworkResult] = useState<CourseworkResult | null>(null);

  const modeLabel = useMemo(() => modeMathParams(mode).label, [mode]);
  const canUseReportMode = Boolean(traceDec);
  const modeBadgeIcon = useMemo(() => {
    if (mode === 'lightsaber')
      return <Sparkles size={14} />;
    if (mode === 'firesaber')
      return <Flame size={14} />;
    return <ShieldCheck size={14} />;
  }, [mode]);

  const applyCourseworkResult = useCallback(
    (
      r: Awaited<ReturnType<typeof postCoursework>>,
      withDec: boolean,
      includeEnc: boolean,
    ) => {
      const view = buildCourseworkView(r, { includeEnc, includeDec: withDec && includeEnc });
      setPk(view.pk);
      setSk(view.sk);
      setCt(view.ct);
      setSsEnc(view.ssEnc);
      setSsDec(view.ssDec);
      setTraceKeygen(view.traceKeygen);
      setTraceEnc(view.traceEnc);
      setTraceDec(view.traceDec);
    },
    [],
  );

  const cycleMode = useCallback(() => {
    setMode((prev) => {
      const idx = modeOrder.indexOf(prev);
      return modeOrder[(idx + 1) % modeOrder.length];
    });
    setReportMode(false);
    setCourseworkResult(null);
    setPk('');
    setSk('');
    setCt('');
    setSsEnc('');
    setSsDec('');
    setTraceKeygen(null);
    setTraceEnc(null);
    setTraceDec(null);
  }, []);

  const runSafe = useCallback(
    async (fn: () => Promise<void>) => {
      setErr(null);
      setBusy(true);
      try {
        await fn();
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  const handleKeygen = useCallback(() => {
    void runSafe(async () => {
      const r = await postCoursework(mode);
      setCourseworkResult(r);
      setReportMode(false);
      applyCourseworkResult(r, false, false);
    });
  }, [applyCourseworkResult, mode, runSafe]);

  const handleEncapsulate = useCallback(() => {
    void runSafe(async () => {
      if (!courseworkResult)
        throw new Error('Сначала выполните генерацию ключей.');
      setReportMode(false);
      applyCourseworkResult(courseworkResult, false, true);
    });
  }, [applyCourseworkResult, courseworkResult, runSafe]);

  const handleDecapsulate = useCallback(() => {
    void runSafe(async () => {
      if (!courseworkResult)
        throw new Error('Сначала выполните генерацию ключей и инкапсуляцию.');
      applyCourseworkResult(courseworkResult, true, true);
    });
  }, [applyCourseworkResult, courseworkResult, runSafe]);

  return (
    <main className="app-shell">
      <HeroPanel
        busy={busy}
        modeLabel={modeLabel}
        modeBadgeIcon={modeBadgeIcon}
        showLongValues={showLongValues}
        reportMode={reportMode}
        canUseReportMode={canUseReportMode}
        err={err}
        onCycleMode={cycleMode}
        onToggleLongValues={setShowLongValues}
        onToggleReportMode={(checked) => {
          if (canUseReportMode)
            setReportMode(checked);
        }}
      />
      <KemOperationsPanel
        busy={busy}
        pk={reportMode ? pk : truncateLongValue(pk, showLongValues)}
        sk={reportMode ? sk : truncateLongValue(sk, showLongValues)}
        ct={reportMode ? ct : truncateLongValue(ct, showLongValues)}
        ssEnc={reportMode ? ssEnc : truncateLongValue(ssEnc, showLongValues)}
        ssDec={reportMode ? ssDec : truncateLongValue(ssDec, showLongValues)}
        onKeygen={handleKeygen}
        onEncapsulate={handleEncapsulate}
        onDecapsulate={handleDecapsulate}
      />
      <TracePanel
        traceKeygen={traceKeygen}
        traceEnc={traceEnc}
        traceDec={traceDec}
        reportMode={reportMode}
      />
      <BenchmarkPanel operationsBusy={busy} hidden={!courseworkResult} />
    </main>
  );
}
