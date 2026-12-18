import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Gender, KelasLevel, RombelLetter, SemesterNumber, StudentRecord } from '../types/pai';
import {
  averageNumbers,
  calcHafalanAverage,
  formatScore,
  parseScoreInput,
} from '../utils/calculations';
import { StudentNameCell } from './StudentNameCell';

interface HafalanSurahViewProps {
  students: StudentRecord[];
  surahs: string[];
  kelas: KelasLevel;
  rombel: RombelLetter;
  semester: SemesterNumber;
  kktp: number;
  onUpdateIdentity: (no: number, field: 'name' | 'gender', value: string) => void;
  onUpdateHafalanScore: (no: number, surah: string, value: number | null) => void;
  onUpdateHafalanNote: (no: number, note: string) => void;
  onAddSurah: (surahName: string) => void;
  onRemoveSurah: (surahName: string) => void;
}

export function HafalanSurahView({
  students,
  surahs,
  kelas,
  rombel,
  semester,
  kktp,
  onUpdateIdentity,
  onUpdateHafalanScore,
  onUpdateHafalanNote,
  onAddSurah,
  onRemoveSurah,
}: HafalanSurahViewProps) {
  const [newSurah, setNewSurah] = useState('');

  const footerAvgs = useMemo(() => {
    const perSurah: Record<string, number | null> = {};
    for (const surah of surahs) {
      perSurah[surah] = averageNumbers(
        students.map((s) => s.hafalan?.[semester]?.[surah] ?? null)
      );
    }
    const overall = averageNumbers(
      students.map((s) => calcHafalanAverage(s, semester, surahs))
    );
    return { perSurah, overall };
  }, [students, surahs, semester]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSurah.trim();
    if (!trimmed) return;
    onAddSurah(trimmed);
    setNewSurah('');
  };

  return (
    <div className="space-y-3">
      {/* Toolbar Tambah Surah & Keterangan */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={handleAdd} className="flex items-center gap-2">
          <input
            type="text"
            value={newSurah}
            onChange={(e) => setNewSurah(e.target.value)}
            placeholder="Tambah surah pendek (cth. Al-Qadr)..."
            className="px-3 py-1.5 w-60 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:border-sky-600"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Surah
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 text-rose-700 font-medium">
            <span className="inline-block w-3 h-3 rounded-xs bg-rose-100 border border-rose-300" />
            Kurang (&lt; {kktp}) Merah
          </span>
          <span className="inline-flex items-center gap-1.5 text-blue-700 font-medium">
            <span className="inline-block w-3 h-3 rounded-xs bg-blue-100 border border-blue-300" />
            Bagus (&ge; {kktp}) Biru
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="table-scroll overflow-auto max-h-[calc(100vh-260px)] min-h-[400px]">
          <table className="border-separate border-spacing-0 text-xs w-max min-w-full">
            <thead>
              <tr className="h-[44px]">
                <th className="sticky top-0 left-0 z-30 w-[44px] min-w-[44px] max-w-[44px] bg-sky-950 text-white font-semibold text-center border-b border-r border-sky-900 px-1">
                  No
                </th>
                <th className="sticky top-0 md:left-[44px] z-30 w-[310px] min-w-[310px] max-w-[310px] bg-sky-950 text-white font-semibold text-left border-b border-r border-sky-900 px-3">
                  Nama Siswa ({kelas}
                  {rombel})
                </th>
                <th className="sticky top-0 md:left-[354px] z-30 w-[52px] min-w-[52px] max-w-[52px] bg-sky-950 text-white font-semibold text-center border-b border-r border-sky-800 px-1 shadow-[3px_0_8px_-3px_rgba(12,74,110,0.25)]">
                  L/P
                </th>

                {surahs.map((surah) => (
                  <th
                    key={surah}
                    className="sticky top-0 z-20 min-w-[130px] bg-sky-900 text-white font-semibold text-center border-b border-r border-sky-800 px-2.5"
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="truncate max-w-[110px]" title={surah}>
                        Q.S. {surah}
                      </span>
                      {surahs.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onRemoveSurah(surah)}
                          title={`Hapus kolom ${surah}`}
                          className="p-0.5 text-sky-300 hover:text-rose-300 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </th>
                ))}

                <th className="sticky top-0 z-20 w-[96px] min-w-[96px] bg-teal-900 text-white font-semibold text-center border-b border-r border-teal-800 px-2">
                  Rata-rata
                </th>
                <th className="sticky top-0 z-20 w-[130px] min-w-[130px] bg-teal-900 text-white font-semibold text-center border-b border-r border-teal-800 px-2">
                  Keterangan
                </th>
                <th className="sticky top-0 z-20 min-w-[210px] bg-sky-950 text-white font-semibold text-left border-b border-sky-900 px-3">
                  Catatan Hafalan
                </th>
              </tr>
            </thead>

            <tbody>
              {students.map((student) => {
                const avg = calcHafalanAverage(student, semester, surahs);
                const isBelow = avg !== null && avg < kktp;
                return (
                  <tr key={student.no} className="group min-h-[38px]">
                    <td className="sticky left-0 z-10 w-[44px] min-w-[44px] max-w-[44px] bg-white group-hover:bg-sky-50 text-center font-mono-num text-slate-500 border-b border-r border-slate-200 px-1">
                      {student.no}
                    </td>
                    <td className="md:sticky md:left-[44px] z-10 w-[310px] min-w-[310px] max-w-[310px] bg-white group-hover:bg-sky-50 border-b border-r border-slate-200 px-1 py-0.5">
                      <StudentNameCell
                        no={student.no}
                        name={student.name}
                        onChange={(val) => onUpdateIdentity(student.no, 'name', val)}
                      />
                    </td>
                    <td className="md:sticky md:left-[354px] z-10 w-[52px] min-w-[52px] max-w-[52px] bg-white group-hover:bg-sky-50 border-b border-r border-slate-300 px-1 shadow-[3px_0_8px_-3px_rgba(12,74,110,0.14)]">
                      <select
                        value={student.gender}
                        onChange={(e) =>
                          onUpdateIdentity(student.no, 'gender', e.target.value as Gender)
                        }
                        className="w-full h-[30px] text-xs font-medium text-center text-slate-700 bg-transparent rounded-md hover:bg-slate-100/70 focus:bg-white focus:outline-none cursor-pointer"
                      >
                        <option value="">-</option>
                        <option value="L">L</option>
                        <option value="P">P</option>
                      </select>
                    </td>

                    {surahs.map((surah) => {
                      const val = student.hafalan?.[semester]?.[surah] ?? null;
                      const below = val !== null && val < kktp;
                      return (
                        <td
                          key={surah}
                          className={`border-b border-r border-slate-200 p-0.5 ${
                            val === null
                              ? 'bg-white group-hover:bg-sky-50/40'
                              : below
                              ? 'bg-rose-50'
                              : 'bg-blue-50/60'
                          }`}
                        >
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step="any"
                            value={val === null ? '' : val}
                            onChange={(e) => {
                              const raw = e.target.value;
                              if (raw.trim() === '') {
                                onUpdateHafalanScore(student.no, surah, null);
                              } else {
                                const parsed = parseScoreInput(raw);
                                if (parsed !== null) onUpdateHafalanScore(student.no, surah, parsed);
                              }
                            }}
                            placeholder="0-100"
                            className={`w-full h-[30px] text-center font-mono-num text-xs rounded-sm focus:outline-none focus:ring-2 focus:ring-sky-600/40 placeholder:text-slate-300 ${
                              val === null
                                ? 'text-slate-800 bg-transparent focus:bg-white'
                                : below
                                ? 'text-rose-700 font-semibold bg-rose-50 focus:bg-white'
                                : 'text-blue-700 font-semibold bg-blue-50/60 focus:bg-white'
                            }`}
                          />
                        </td>
                      );
                    })}

                    <td
                      className={`border-b border-r border-slate-200 px-2 text-center font-mono-num font-semibold ${
                        avg === null
                          ? 'bg-slate-50/70 text-slate-600'
                          : isBelow
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-blue-50/70 text-blue-700'
                      }`}
                    >
                      {formatScore(avg)}
                    </td>

                    <td
                      className={`border-b border-r border-slate-200 px-2 text-center font-medium ${
                        avg === null
                          ? 'bg-slate-50/70 text-slate-400'
                          : isBelow
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-blue-50/70 text-blue-700'
                      }`}
                    >
                      {avg === null ? '-' : isBelow ? 'Perlu Bimbingan' : 'Tuntas'}
                    </td>

                    <td className="border-b border-slate-200 px-1.5 bg-white group-hover:bg-sky-50/40">
                      <input
                        type="text"
                        value={student.hafalanNotes?.[semester] || ''}
                        onChange={(e) => onUpdateHafalanNote(student.no, e.target.value)}
                        placeholder="Catatan tajwid / kelancaran..."
                        className="w-full h-[30px] px-2 text-xs text-slate-700 bg-transparent rounded hover:bg-slate-100/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600/30 placeholder:text-slate-300"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>

            <tfoot>
              <tr className="h-[40px] bg-sky-950 text-white font-semibold">
                <td className="sticky bottom-0 left-0 z-30 bg-sky-950 border-t border-r border-sky-800" />
                <td className="sticky bottom-0 md:left-[44px] z-30 bg-sky-950 border-t border-r border-sky-800 px-3 text-left whitespace-nowrap">
                  Rata-rata Kelas {kelas}
                  {rombel}
                </td>
                <td className="sticky bottom-0 md:left-[354px] z-30 bg-sky-950 border-t border-r border-sky-800 shadow-[3px_0_8px_-3px_rgba(12,74,110,0.3)]" />
                {surahs.map((surah) => (
                  <td
                    key={`avg-s-${surah}`}
                    className="sticky bottom-0 z-20 bg-sky-950 border-t border-r border-sky-800 text-center font-mono-num"
                  >
                    {formatScore(footerAvgs.perSurah[surah])}
                  </td>
                ))}
                <td className="sticky bottom-0 z-20 bg-teal-900 border-t border-r border-teal-800 text-center font-mono-num">
                  {formatScore(footerAvgs.overall)}
                </td>
                <td className="sticky bottom-0 z-20 bg-teal-900 border-t border-r border-teal-800 text-center">
                  {footerAvgs.overall === null
                    ? '-'
                    : footerAvgs.overall >= kktp
                    ? 'Tuntas'
                    : 'Perlu Bimbingan'}
                </td>
                <td className="sticky bottom-0 z-20 bg-sky-950 border-t border-sky-800" />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
