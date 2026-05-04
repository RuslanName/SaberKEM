// @ts-ignore
import { BlockMath } from 'react-katex';

import type { TraceEntry, TraceSection } from '../types/trace';

type TracePanelProps = {
  traceKeygen: TraceEntry | null;
  traceEnc: TraceEntry | null;
  traceDec: TraceEntry | null;
};

type TraceDetailsProps = {
  sections: TraceSection[];
};

function TraceDetails({ sections }: TraceDetailsProps) {
  return (
    <div className="trace-grid">
      {sections.map((section, idx) => (
        <div className="trace-row" key={`${section.label}-${idx}`}>
          <div className="trace-keyword">{section.label}</div>
          <div className="trace-content">
            {section.text ? <p>{section.text}</p> : null}
            {section.math ? (
              <div className="trace-math">
                <BlockMath math={section.math} />
              </div>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

function TraceBlock({ entry }: { entry: TraceEntry }) {
  return (
    <details className="trace-block">
      <summary>{entry.title}</summary>
      <TraceDetails sections={entry.sections} />
    </details>
  );
}

export function TracePanel({ traceKeygen, traceEnc, traceDec }: TracePanelProps) {
  return (
    <div className="panel">
      <h2>Ход решения с формулами</h2>
      <p className="subtle">
        После выполнения каждой операции появляется отдельный блок с
        вычислениями. По умолчанию блоки свернуты.
      </p>
      {traceKeygen ? <TraceBlock entry={traceKeygen} /> : null}
      {traceEnc ? <TraceBlock entry={traceEnc} /> : null}
      {traceDec ? <TraceBlock entry={traceDec} /> : null}
    </div>
  );
}
