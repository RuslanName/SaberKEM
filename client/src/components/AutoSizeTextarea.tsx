import { useLayoutEffect, useRef } from 'react';

type AutoSizeTextareaProps = {
  id: string;
  value: string;
};

export function AutoSizeTextarea({ id, value }: AutoSizeTextareaProps) {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el)
      return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      id={id}
      ref={ref}
      value={value}
      readOnly
    />
  );
}
