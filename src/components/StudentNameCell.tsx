import { useState } from 'react';

interface StudentNameCellProps {
  no: number;
  name: string;
  onChange: (value: string) => void;
}

export function StudentNameCell({ no, name, onChange }: StudentNameCellProps) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <input
        type="text"
        autoFocus
        value={name}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => setEditing(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === 'Escape') {
            setEditing(false);
          }
        }}
        placeholder={`Nama siswa ${no}...`}
        aria-label={`Nama siswa nomor ${no}`}
        className="w-full min-h-[30px] px-2 py-1 text-xs text-slate-900 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600/40 placeholder:text-slate-300"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      title={name ? `${name} (Klik untuk ubah)` : `Isi nama siswa ${no}`}
      aria-label={`Nama siswa nomor ${no}: ${name || 'kosong'}`}
      className="w-full min-h-[30px] px-2 py-1 text-left text-xs leading-snug rounded-md hover:bg-slate-100/80 focus:outline-none focus:ring-2 focus:ring-sky-600/30 whitespace-normal break-words cursor-text transition-colors"
    >
      {name.trim() !== '' ? (
        <span className="text-slate-900 font-medium">{name}</span>
      ) : (
        <span className="text-slate-300 font-normal">Nama siswa {no}...</span>
      )}
    </button>
  );
}
