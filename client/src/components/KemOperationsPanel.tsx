import { KeyRound, KeySquare, LockKeyhole, ShieldCheck, UnlockKeyhole } from 'lucide-react';

import { AutoSizeTextarea } from './AutoSizeTextarea';

type KemOperationsPanelProps = {
  busy: boolean;
  pk: string;
  sk: string;
  ct: string;
  ssEnc: string;
  ssDec: string;
  onKeygen: () => void;
  onEncapsulate: () => void;
  onDecapsulate: () => void;
};

export function KemOperationsPanel({
  busy,
  pk,
  sk,
  ct,
  ssEnc,
  ssDec,
  onKeygen,
  onEncapsulate,
  onDecapsulate,
}: KemOperationsPanelProps) {
  return (
    <div className="panel kem-ops-panel">
      <h2>KEM операции</h2>
      <div className="actions-row">
        <button
          type="button"
          className="btn-keygen"
          disabled={busy}
          onClick={onKeygen}
        >
          <KeyRound className="btn-icon" size={16} />
          Генерация ключей
        </button>
        <button
          type="button"
          className="btn-encapsulate"
          disabled={busy || !pk}
          onClick={onEncapsulate}
        >
          <LockKeyhole className="btn-icon" size={16} />
          Инкапсуляция
        </button>
        <button
          type="button"
          className="btn-decapsulate"
          disabled={busy || !ct || !sk}
          onClick={onDecapsulate}
        >
          <UnlockKeyhole className="btn-icon" size={16} />
          Декапсуляция
        </button>
      </div>
      <label htmlFor="pk">
        <KeySquare className="inline-icon" size={15} />
        Открытый ключ (base64)
      </label>
      <AutoSizeTextarea id="pk" value={pk} />
      <label htmlFor="sk">
        <KeySquare className="inline-icon" size={15} />
        Закрытый ключ (base64)
      </label>
      <AutoSizeTextarea id="sk" value={sk} />
      <label htmlFor="ct">
        <LockKeyhole className="inline-icon" size={15} />
        Шифртекст (base64)
      </label>
      <AutoSizeTextarea id="ct" value={ct} />
      <label htmlFor="ss1">
        <ShieldCheck className="inline-icon" size={15} />
        Общий секрет (инкапсуляция)
      </label>
      <AutoSizeTextarea id="ss1" value={ssEnc} />
      <label htmlFor="ss2">
        <ShieldCheck className="inline-icon" size={15} />
        Общий секрет (декапсуляция)
      </label>
      <AutoSizeTextarea id="ss2" value={ssDec} />
    </div>
  );
}
