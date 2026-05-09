export type TraceSection = {
  label: 'Дано' | 'Формула' | 'Подстановка' | 'Результат';
  text?: string;
  math?: string;
};

export type TraceEntry = {
  title: string;
  reportStep?: string;
  reportCaption?: string;
  sections: TraceSection[];
};
