import React, { useMemo, useRef, useState } from 'react';
import { ClipboardPaste, FileSpreadsheet, X } from 'lucide-react';
import { Gender, KelasLevel, RombelLetter } from '../types/pai';
import { parseSpreadsheetStudents } from '../utils/storage';

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeKelas: KelasLevel;
  activeRombel: RombelLetter;
  onApplyImport: (
    entries: Array<{ name: string; gender: Gender }>,
    mode: 'replace' | 'fill-empty'
  ) => void;
}

function parseRawStudents(raw: string): Array<{ name: string; gender: Gender }> {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const parsed: Array<{ name: string; gender: Gender }> = [];

  for (const line of lines) {
    if (parsed.length >= 30) break;

    const parts = line.includes('\t')
      ? line.split('\t').map((p) => p.trim())
      : line.includes(';')
      ? line.split(';').map((p) => p.trim())
      : [line];

    let name = '';
    let gender: Gender = '';

    if (parts.length >= 3 && /^\d+\.?$/.test(parts[0])) {
      name = parts[1];
      const g = parts[2].toUpperCase();
      if (g === 'L' || g === 'LAKI-LAKI') gender = 'L';
      else if (g === 'P' || g === 'PEREMPUAN') gender = 'P';
    } else if (parts.length >= 2) {
      if (/^\d+\.?$/.test(parts[0])) {
        name = parts[1];
        const maybeG = (parts[2] || '').toUpperCase();
        if (maybeG === 'L' || maybeG === 'P') gender = maybeG;
      } else {
        name = parts[0];
        const g = parts[1].toUpperCase();
        if (g === 'L' || g === 'LAKI-LAKI') gender = 'L';
        else if (g === 'P' || g === 'PEREMPUAN') gender = 'P';
      }
    } else {
      const cleaned = parts[0].replace(/^\d+[.)]\s*/, '').trim();
      const match = cleaned.match(/^(.+?)\s+([LP])$/i);
      if (match) {
        name = match[1].trim();
        gender = match[2].toUpperCase() as Gender;
      } else {
        name = cleaned;
      }
    }

    if (name) {
      parsed.push({ name, gender });
    }
  }

  return parsed;
}

export function BulkImportModal({
  isOpen,
  onClose,
  activeKelas,
  activeRombel,
  onApplyImport,
}: BulkImportModalProps) {
  const [rawText, setRawText] = useState('');
  const [excelEntries, setExcelEntries] = useState<Array<{ name: string; gender: Gender }> | null>(null);
  const [fileName, setFileName] = useState('');
  const [mode, setMode] = useState<'replace' | 'fill-empty'>('replace');
  const fileRef = useRef<HTMLInputElement>(null);

  const preview = useMemo(
    () => (excelEntries !== null ? excelEntries : parseRawStudents(rawText)),
    [excelEntries, rawText]
  );

  if (!isOpen) return null;

  const handleExcelFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseSpreadsheetStudents(file);
      setExcelEntries(parsed);
      setFileName(file.name);
    } catch {
      setExcelEntries([]);
      setFileName('');
    }
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (preview.length === 0) return;
    onApplyImport(preview, mode);
    setRawText('');
    setExcelEntries(null);
    setFileName('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-import-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div>
            <h2 id="bulk-import-title" className="text-base font-semibold text-slate-900">
              Impor Data Siswa (Excel / Tempel Teks) — Kelas {activeKelas}
              {activeRombel}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Unggah berkas Excel (.xlsx/.csv) atau tempel langsung daftar nama siswa (maks. 30 siswa).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg cursor-pointer"
            aria-label="Tutup impor massal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-sky-50/80 border border-sky-200 rounded-lg">
            <div className="text-xs text-sky-950">
              {fileName ? (
                <span>
                  Berkas dimuat: <strong>{fileName}</strong>
                </span>
              ) : (
                <span>Pilih file Excel (.xlsx, .xls, .csv) berisi daftar siswa</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-sky-800 hover:bg-sky-900 rounded-lg cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Pilih File Excel
              </button>
              {excelEntries !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setExcelEntries(null);
                    setFileName('');
                  }}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-300 rounded-lg cursor-pointer"
                >
                  Pakai Teks
                </button>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleExcelFile}
              className="hidden"
            />
          </div>

          {excelEntries === null && (
            <div>
              <label htmlFor="bulk-textarea" className="block text-xs font-medium text-slate-700 mb-1.5">
                Atau Tempel Daftar Siswa (satu baris per siswa)
              </label>
              <textarea
                id="bulk-textarea"
                rows={6}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={`Contoh format yang didukung:\nAhmad Fauzan\tL\nAisyah Putri\tP\n1. Budi Santoso L\nSiti Rahma`}
                className="w-full px-3 py-2.5 text-sm font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 text-xs text-slate-700">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="import-mode"
                  checked={mode === 'replace'}
                  onChange={() => setMode('replace')}
                  className="text-sky-700"
                />
                <span>Timpa dari No. 1</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="import-mode"
                  checked={mode === 'fill-empty'}
                  onChange={() => setMode('fill-empty')}
                  className="text-sky-700"
                />
                <span>Isi baris yang masih kosong</span>
              </label>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              Terbaca: <strong className="text-slate-800">{preview.length}</strong> / 30 siswa
            </span>
          </div>

          {preview.length > 0 && (
            <div className="border border-slate-200 rounded-lg max-h-44 overflow-y-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 sticky top-0">
                  <tr>
                    <th className="py-1.5 px-3 w-12">No</th>
                    <th className="py-1.5 px-3">Nama Siswa</th>
                    <th className="py-1.5 px-3 w-16 text-center">L/P</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {preview.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-1.5 px-3 font-mono-num text-slate-500">{idx + 1}</td>
                      <td className="py-1.5 px-3 text-slate-800 font-medium">{item.name}</td>
                      <td className="py-1.5 px-3 text-center font-mono-num text-slate-600">
                        {item.gender || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={preview.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-sky-800 hover:bg-sky-900 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg cursor-pointer"
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              Terapkan ke Kelas {activeKelas}
              {activeRombel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
