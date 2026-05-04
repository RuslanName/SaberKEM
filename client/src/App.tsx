import { useCallback, useMemo, useState } from 'react';
import { Flame, ShieldCheck, Sparkles } from 'lucide-react';

import type { KemMode } from './api';
import { postDecapsulate, postEncapsulate, postKeygen } from './api';
import { HeroPanel } from './components/HeroPanel';
import { KemOperationsPanel } from './components/KemOperationsPanel';
import { TracePanel } from './components/TracePanel';
import type { TraceEntry } from './types/trace';
import {
  bufferFromBase64Length,
  expectedBase64Length,
  matchingBytesFromBase64,
  modeMathParams,
  modeOrder,
  truncateLongValue,
} from './utils/kem-ui';

export function App() {
  const [mode, setMode] = useState<KemMode>('saber');
  const [showLongValues, setShowLongValues] = useState(false);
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

  const modeLabel = useMemo(() => modeMathParams(mode).label, [mode]);
  const modeBadgeIcon = useMemo(() => {
    if (mode === 'lightsaber')
      return <Sparkles size={14} />;
    if (mode === 'firesaber')
      return <Flame size={14} />;
    return <ShieldCheck size={14} />;
  }, [mode]);

  const cycleMode = useCallback(() => {
    setMode((prev) => {
      const idx = modeOrder.indexOf(prev);
      return modeOrder[(idx + 1) % modeOrder.length];
    });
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
      const kp = await postKeygen(mode);
      const p = modeMathParams(mode);
      const pkExpectedB64 = expectedBase64Length(kp.meta.publicKeyBytes);
      const skExpectedB64 = expectedBase64Length(kp.meta.secretKeyBytes);

      setPk(kp.publicKey);
      setSk(kp.secretKey);
      setCt('');
      setSsEnc('');
      setSsDec('');
      setTraceEnc(null);
      setTraceDec(null);
      setTraceKeygen({
        title: 'Генерация ключей: расчёты и параметры',
        sections: [
          {
            label: 'Дано',
            math:
              String.raw`\mathrm{mode}=` +
              `${p.label}` +
              String.raw`,\ L=` +
              `${p.l}` +
              String.raw`,\ E_q=` +
              `${p.eq}` +
              String.raw`,\ E_p=` +
              `${p.ep}` +
              String.raw`,\ E_t=` +
              `${p.et}` +
              String.raw`,\ N=256,\ pk_{bytes}=` +
              `${kp.meta.publicKeyBytes}` +
              String.raw`,\ sk_{bytes}=` +
              `${kp.meta.secretKeyBytes}`,
          },
          {
            label: 'Формула',
            math: String.raw`\left|X_{b64}\right| = 4\cdot\left\lceil\frac{X_{bytes}}{3}\right\rceil`,
          },
          {
            label: 'Подстановка',
            math:
              String.raw`\left|pk_{b64}\right|=4\cdot\left\lceil\frac{` +
              `${kp.meta.publicKeyBytes}` +
              String.raw`}{3}\right\rceil=` +
              `${pkExpectedB64}` +
              String.raw`,\quad \left|sk_{b64}\right|=4\cdot\left\lceil\frac{` +
              `${kp.meta.secretKeyBytes}` +
              String.raw`}{3}\right\rceil=` +
              `${skExpectedB64}`,
          },
          {
            label: 'Результат',
            math:
              String.raw`\left|pk\right|=` +
              `${kp.publicKey.length}` +
              String.raw`,\ \left|sk\right|=` +
              `${kp.secretKey.length}` +
              String.raw`,\ (pk,sk)\leftarrow \mathrm{KeyGen}(\mathrm{seed}_A,\mathrm{seed}_s,\mathrm{noise})`,
          },
        ],
      });
    });
  }, [mode, runSafe]);

  const handleEncapsulate = useCallback(() => {
    void runSafe(async () => {
      const r = await postEncapsulate(mode, pk);
      const p = modeMathParams(mode);
      const ctBytes = bufferFromBase64Length(r.ciphertext);
      const ssBytes = bufferFromBase64Length(r.sharedSecret);

      setCt(r.ciphertext);
      setSsEnc(r.sharedSecret);
      setSsDec('');
      setTraceDec(null);
      setTraceEnc({
        title: 'Инкапсуляция: реальные вычисления',
        sections: [
          {
            label: 'Дано',
            math:
              String.raw`\mathrm{mode}=` +
              `${p.label}` +
              String.raw`,\ ct_{bytes}=` +
              `${ctBytes}` +
              String.raw`,\ ss_{bytes}=` +
              `${ssBytes}`,
          },
          {
            label: 'Формула',
            math: String.raw`ss = \mathrm{KDF}\!\left(\overline{K}\,\|\,H(c)\right),\quad \left|X_{b64}\right| = 4\cdot\left\lceil\frac{X_{bytes}}{3}\right\rceil`,
          },
          {
            label: 'Подстановка',
            math:
              String.raw`\left|ct_{b64}\right|=4\cdot\left\lceil\frac{` +
              `${ctBytes}` +
              String.raw`}{3}\right\rceil=` +
              `${expectedBase64Length(ctBytes)}` +
              String.raw`,\quad \left|ss_{b64}\right|=4\cdot\left\lceil\frac{` +
              `${ssBytes}` +
              String.raw`}{3}\right\rceil=` +
              `${expectedBase64Length(ssBytes)}`,
          },
          {
            label: 'Результат',
            math:
              String.raw`\left|ct\right|=` +
              `${r.ciphertext.length}` +
              String.raw`,\ \left|ss\right|=` +
              `${r.sharedSecret.length}` +
              String.raw`,\ c\leftarrow \mathrm{Enc}(pk,m'),\ ss\leftarrow \mathrm{KDF}(\overline{K}\,\|\,H(c))`,
          },
        ],
      });
    });
  }, [mode, pk, runSafe]);

  const handleDecapsulate = useCallback(() => {
    void runSafe(async () => {
      const r = await postDecapsulate(mode, ct, sk);
      const p = modeMathParams(mode);
      const ssBytes = bufferFromBase64Length(r.sharedSecret);

      setSsDec(r.sharedSecret);
      if (ssEnc && r.sharedSecret) {
        const same = ssEnc === r.sharedSecret;
        const equalBytes = same
          ? ssBytes
          : matchingBytesFromBase64(ssEnc, r.sharedSecret);
        setTraceDec({
          title: 'Декапсуляция: проверка корректности',
          sections: [
            {
              label: 'Дано',
              math:
                String.raw`\mathrm{mode}=` +
                `${p.label}` +
                String.raw`,\ ss_{dec,bytes}=` +
                `${ssBytes}` +
                String.raw`,\ ss_{enc,bytes}=` +
                `${bufferFromBase64Length(ssEnc)}`,
            },
            {
              label: 'Формула',
              math: String.raw`c' \stackrel{?}{=} c,\qquad ss_{dec} \stackrel{?}{=} ss_{enc}`,
            },
            {
              label: 'Подстановка',
              math:
                String.raw`\mathrm{match\_bytes}=\frac{` +
                `${equalBytes}` +
                `}{${ssBytes}},\quad c'${same ? '=' : '\\neq'}c`,
            },
            {
              label: 'Результат',
              math:
                String.raw`ss_{dec}` +
                `${same ? '=' : '\\neq'}` +
                String.raw`ss_{enc},\ \mathrm{FO\ check}:` +
                `${same ? String.raw`\ \text{passed}` : String.raw`\ \text{failed}`}`,
            },
          ],
        });
      } else {
        setTraceDec({
          title: 'Декапсуляция: вычисления',
          sections: [
            {
              label: 'Дано',
              math:
                String.raw`\mathrm{mode}=` +
                `${p.label}` +
                String.raw`,\ ss_{dec,bytes}=` +
                `${ssBytes}` +
                String.raw`,\left|ss_{dec}\right|_{b64}=` +
                `${r.sharedSecret.length}`,
            },
            {
              label: 'Формула',
              math: String.raw`m' \leftarrow \mathrm{Dec}(sk,c),\qquad ss=\mathrm{KDF}\!\left(m' \,\|\, H(c)\right)`,
            },
            {
              label: 'Результат',
              math: String.raw`ss=\mathrm{KDF}\!\left(m' \,\|\, H(c)\right)`,
            },
          ],
        });
      }
    });
  }, [ct, mode, runSafe, sk, ssEnc]);

  return (
    <main className="app-shell">
      <HeroPanel
        busy={busy}
        modeLabel={modeLabel}
        modeBadgeIcon={modeBadgeIcon}
        showLongValues={showLongValues}
        err={err}
        onCycleMode={cycleMode}
        onToggleLongValues={setShowLongValues}
      />
      <KemOperationsPanel
        busy={busy}
        pk={truncateLongValue(pk, showLongValues)}
        sk={truncateLongValue(sk, showLongValues)}
        ct={truncateLongValue(ct, showLongValues)}
        ssEnc={truncateLongValue(ssEnc, showLongValues)}
        ssDec={truncateLongValue(ssDec, showLongValues)}
        onKeygen={handleKeygen}
        onEncapsulate={handleEncapsulate}
        onDecapsulate={handleDecapsulate}
      />
      <TracePanel
        traceKeygen={traceKeygen}
        traceEnc={traceEnc}
        traceDec={traceDec}
      />
    </main>
  );
}
