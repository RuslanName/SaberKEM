import { useState } from 'react';
import { Timer } from 'lucide-react';

import { postBenchmark, type BenchmarkResult } from '../api';
import { modeMathParams } from '../utils/kem-ui';

const operations = [
  ['keygen', 'Генерация ключей'],
  ['encapsulate', 'Инкапсуляция'],
  ['decapsulate', 'Декапсуляция'],
] as const;

const dataSizes = [
  ['publicKeyBytes', 'Открытый ключ'],
  ['secretKeyBytes', 'Секретный ключ'],
  ['ciphertextBytes', 'Шифртекст'],
  ['sharedSecretBytes', 'Общий секрет'],
] as const;

const formatTime = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function BenchmarkPanel({ operationsBusy, hidden }: { operationsBusy: boolean; hidden: boolean }) {
  const [result, setResult] = useState<BenchmarkResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      setResult(await postBenchmark());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel benchmark-panel" id="benchmarks" aria-labelledby="benchmark-title" hidden={hidden}>
      <h2 id="benchmark-title">Бенчмарки</h2>
      <p className="subtle">
        Сравнение LightSaber, Saber и FireSaber. Измеряется вызов нативного модуля на сервере.
      </p>
      <div className="actions-row">
        <button type="button" className="btn-keygen" disabled={busy || operationsBusy} onClick={() => void run()}>
          <Timer className="btn-icon" size={16} aria-hidden="true" />
          {busy ? 'Выполняются замеры…' : result ? 'Повторить замеры' : 'Запустить бенчмарки'}
        </button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {result && (
        <div className="benchmark-modes">
          {result.modes.map(({ mode, timings, sizes }) => (
            <section className="benchmark-mode" key={mode} aria-labelledby={'benchmark-' + mode}>
              <h3 id={'benchmark-' + mode}>{modeMathParams(mode).label}</h3>
              <div className="benchmark-time-head" aria-hidden="true">
                <span>Время, мкс</span>
                <span>Медиана</span>
                <span>p95</span>
              </div>
              <dl className="benchmark-list">
                {operations.map(([operation, label]) => (
                  <div className="benchmark-time-row" key={operation}>
                    <dt>{label}</dt>
                    <dd>
                      <span className="benchmark-sr-only">Медиана, мкс: </span>
                      {formatTime.format(timings[operation].medianUs)}
                    </dd>
                    <dd>
                      <span className="benchmark-sr-only">p95, мкс: </span>
                      {formatTime.format(timings[operation].p95Us)}
                    </dd>
                  </div>
                ))}
                {dataSizes.map(([size, label]) => (
                  <div key={size}>
                    <dt>{label}</dt>
                    <dd>{sizes[size]} Б</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
