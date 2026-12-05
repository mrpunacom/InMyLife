'use client';

type Props = { id: string; label: string; value: string; onChange: (v: string) => void; disabled?: boolean; rows?: number; placeholder?: string };

/** A large labelled box. */
export function Field({ id, label, value, onChange, disabled, rows, placeholder }: Props) {
  const common = { id, value, disabled, placeholder, className: 'field', onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value) };
  return (
    <div>
      <label className="flabel" htmlFor={id}>{label}</label>
      {rows ? <textarea rows={rows} {...common} /> : <input {...common} />}
    </div>
  );
}
