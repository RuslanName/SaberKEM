import type { ReactNode } from 'react';
import { ShieldCheck, Text } from 'lucide-react';

type HeroPanelProps = {
  busy: boolean;
  modeLabel: string;
  modeBadgeIcon: ReactNode;
  showLongValues: boolean;
  err: string | null;
  onCycleMode: () => void;
  onToggleLongValues: (checked: boolean) => void;
};

export function HeroPanel({
  busy,
  modeLabel,
  modeBadgeIcon,
  showLongValues,
  err,
  onCycleMode,
  onToggleLongValues,
}: HeroPanelProps) {
  return (
    <div className="panel panel-hero-wrap">
      <div className="hero">
        <div className="hero-title">
          <ShieldCheck size={21} />
          <h1>SABER (KEM)</h1>
        </div>
        <p className="subtle">
          Выберите режим, выполните операции и изучите реальные вычисления по
          формулам для каждого шага.
        </p>
        <div className="hero-badges">
          <button
            type="button"
            className="hero-badge hero-mode-button"
            onClick={onCycleMode}
            disabled={busy}
          >
            {modeBadgeIcon}
            Текущий режим: {modeLabel}
          </button>
          <label className={`hero-badge hero-checkbox-badge ${showLongValues ? 'is-on' : 'is-off'}`}>
            <input
              type="checkbox"
              className="hero-checkbox"
              checked={showLongValues}
              onChange={(e) => onToggleLongValues(e.target.checked)}
            />
            <Text size={14} />
            Длинные значения: {showLongValues ? 'показаны полностью' : 'сокращены'}
          </label>
        </div>
      </div>
      {err ? <p className="error">{err}</p> : null}
    </div>
  );
}
