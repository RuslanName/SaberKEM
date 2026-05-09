// @ts-ignore
import { BlockMath } from 'react-katex';

import type { TraceEntry, TraceSection } from '../types/trace';

type TracePanelProps = {
  traceKeygen: TraceEntry | null;
  traceEnc: TraceEntry | null;
  traceDec: TraceEntry | null;
  reportMode: boolean;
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

function ReportBlock({ entry }: { entry: TraceEntry }) {
  return (
    <section className="report-block">
      <h3 className="report-step">
        {entry.reportStep ?? '2.x'} {entry.reportCaption ?? entry.title}
      </h3>
      <TraceDetails sections={entry.sections} />
    </section>
  );
}

export function TracePanel({
  traceKeygen,
  traceEnc,
  traceDec,
  reportMode,
}: TracePanelProps) {
  const hasData = Boolean(traceKeygen || traceEnc || traceDec);
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={`panel ${reportMode ? 'report-panel' : ''}`}>
      <h2>Ход решения с формулами</h2>
      <p className="subtle">
        {reportMode
          ? 'Академичный режим: шаги выведены в формате курсовой работы.'
          : 'После выполнения каждой операции появляется отдельный блок с вычислениями. По умолчанию блоки свернуты.'}
      </p>
      {reportMode && hasData ? (
        <div className="report-actions">
          <button type="button" className="btn-report-export" onClick={handlePrint}>
            Экспорт в PDF
          </button>
        </div>
      ) : null}
      {traceKeygen ? (reportMode ? <ReportBlock entry={traceKeygen} /> : <TraceBlock entry={traceKeygen} />) : null}
      {traceEnc ? (reportMode ? <ReportBlock entry={traceEnc} /> : <TraceBlock entry={traceEnc} />) : null}
      {traceDec ? (reportMode ? <ReportBlock entry={traceDec} /> : <TraceBlock entry={traceDec} />) : null}
    </div>
  );
}
