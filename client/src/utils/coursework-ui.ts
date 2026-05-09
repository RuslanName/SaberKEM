import type { CourseworkResult } from '../api';
import type { TraceEntry } from '../types/trace';

type BuildCourseworkViewOptions = {
  includeEnc: boolean;
  includeDec: boolean;
};

export type CourseworkView = {
  pk: string;
  sk: string;
  ct: string;
  ssEnc: string;
  ssDec: string;
  traceKeygen: TraceEntry;
  traceEnc: TraceEntry | null;
  traceDec: TraceEntry | null;
};

export function buildCourseworkView(
  result: CourseworkResult,
  options: BuildCourseworkViewOptions,
): CourseworkView {
  const { params } = result;
  const keygen = result.run.keygen;
  const enc = result.run.encapsulation;
  const dec = result.run.decapsulation;

  const traceKeygen: TraceEntry = {
    title: 'Генерация ключей (Saber.PKE.KeyGen)',
    reportStep: '2.1',
    reportCaption: 'Генерация ключей (Saber.PKE.KeyGen)',
    sections: [
      {
        label: 'Дано',
        math:
          String.raw`L=` +
          `${params.l}` +
          String.raw`,\ N=` +
          `${params.n}` +
          String.raw`,\ q=2^{` +
          `${params.epsilonQ}` +
          String.raw`}=` +
          `${params.q}` +
          String.raw`,\ p=2^{` +
          `${params.epsilonP}` +
          String.raw`}=` +
          `${params.p}` +
          String.raw`,\ T=2^{` +
          `${params.epsilonT}` +
          String.raw`}=` +
          `${params.T}` +
          String.raw`,\ \mu=` +
          `${params.mu}`,
      },
      {
        label: 'Формула',
        math: String.raw`b=(A^Ts+h)\ \bmod q \gg (\epsilon_q-\epsilon_p),\quad pk=(seed_A,b),\ sk=s`,
      },
      {
        label: 'Подстановка',
        math:
          String.raw`h_1=2^{\epsilon_q-\epsilon_p-1}=` +
          `${params.h1}` +
          String.raw`,\quad h_2=2^{\epsilon_p-2}-2^{\epsilon_p-\epsilon_T-1}+2^{\epsilon_q-\epsilon_p-1}=` +
          `${params.h2}`,
      },
      {
        label: 'Результат',
        math:
          String.raw`|pk|_{bytes}=` +
          `${keygen.meta.publicKeyBytes}` +
          String.raw`,\ |sk|_{bytes}=` +
          `${keygen.meta.secretKeyBytes}` +
          String.raw`,\ \mathrm{Генерация\ ключей\ выполнена\ на\ сервере}`,
      },
    ],
  };

  if (!options.includeEnc) {
    return {
      pk: keygen.publicKey,
      sk: keygen.secretKey,
      ct: '',
      ssEnc: '',
      ssDec: '',
      traceKeygen,
      traceEnc: null,
      traceDec: null,
    };
  }

  const traceEnc: TraceEntry = {
    title: 'Шифрование и инкапсуляция (Saber.PKE.Enc + Saber.KEM.Encaps)',
    reportStep: '2.2',
    reportCaption: 'Шифрование и инкапсуляция (Saber.PKE.Enc + Saber.KEM.Encaps)',
    sections: [
      {
        label: 'Дано',
        math:
          String.raw`|ct|_{bytes}=` +
          `${enc.meta.ciphertextBytes}` +
          String.raw`,\ |ss|_{bytes}=` +
          `${enc.meta.sharedSecretBytes}`,
      },
      {
        label: 'Формула',
        math: String.raw`b'=(As'+h)\bmod q\gg(\epsilon_q-\epsilon_p),\ v'=b^Ts'\bmod p,\ c_m=(v'+h_1-2^{\epsilon_p-1}m)\bmod p\gg(\epsilon_p-\epsilon_T)`,
      },
      {
        label: 'Подстановка',
        math: String.raw`pkh=F(pk),\ (r,\hat K)=G(pkh,m),\ K=H(H(c,\hat K))`,
      },
      {
        label: 'Результат',
        math:
          String.raw`c=(c_m,b'),\ |ct|_{b64}=` +
          `${enc.ciphertext.length}` +
          String.raw`,\ |ss_{enc}|_{b64}=` +
          `${enc.sharedSecret.length}`,
      },
    ],
  };

  if (!options.includeDec) {
    return {
      pk: keygen.publicKey,
      sk: keygen.secretKey,
      ct: enc.ciphertext,
      ssEnc: enc.sharedSecret,
      ssDec: '',
      traceKeygen,
      traceEnc,
      traceDec: null,
    };
  }

  const same = result.run.sharedSecretMatches;
  const traceDec: TraceEntry = {
    title: 'Дешифрование и декапсуляция (Saber.PKE.Dec + Saber.KEM.Decaps)',
    reportStep: '2.3',
    reportCaption: 'Дешифрование и декапсуляция (Saber.PKE.Dec + Saber.KEM.Decaps)',
    sections: [
      {
        label: 'Дано',
        math:
          String.raw`ss_{enc},\ ss_{dec},\ c,\ sk,\ h_2=` +
          `${params.h2}`,
      },
      {
        label: 'Формула',
        math: String.raw`v=b'^Ts \bmod p,\ m'=(v-2^{\epsilon_p-\epsilon_T}c_m+h_2)\bmod p\gg(\epsilon_p-1),\ c'\stackrel{?}{=}c`,
      },
      {
        label: 'Подстановка',
        math:
          String.raw`ss_{enc}` +
          `${same ? '=' : '\\neq'}` +
          String.raw`ss_{dec}`,
      },
      {
        label: 'Результат',
        math: same
          ? String.raw`\mathrm{Ключи\ совпали}`
          : String.raw`\mathrm{Ключи\ не\ совпали}`,
      },
    ],
  };

  return {
    pk: keygen.publicKey,
    sk: keygen.secretKey,
    ct: enc.ciphertext,
    ssEnc: enc.sharedSecret,
    ssDec: dec.sharedSecret,
    traceKeygen,
    traceEnc,
    traceDec,
  };
}
