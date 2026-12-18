import { useMemo } from 'react';
import { SHALAT_ASPECTS } from '../data/kurikulumMerdekaTP';
import { Gender, KelasLevel, RombelLetter, SemesterNumber, StudentRecord } from '../types/pai';
import {
  averageNumbers,
  calcShalatAverage,
  formatScore,
  parseScoreInput,
} from '../utils/calculations';
import { StudentNameCell } from './StudentNameCell';

interface PraktikShalatViewProps {
  students: StudentRecord[];
  kelas: KelasLevel;
  rombel: RombelLetter;
  semester: SemesterNumber;
  kktp: number;
  onUpdateIdentity: (no: number, field: 'name' | 'gender', value: string) => void;
  onUpdateShalatScore: (no: number, aspectIdx: number, value: number | null) => void;
  onUpdateShalatNote: (no: number, note: string) => void;
}

export function PraktikShalatView({
  students,
  kelas,
  rombel,
  semester,
  kktp,
  onUpdateIdentity,
  onUpdateShalatScore,
  onUpdateShalatNote,
}: PraktikShalatViewProps) {
  const footerAvgs = useMemo(() => {
    const perAspect = SHALAT_ASPECTS.map((_, idx) =>
      averageNumbers(students.map((s) => s.shalat?.[semester]?.[idx] ?? null))
    );
    const overall = averageNumbers(students.map((s) => calcShalatAverage(s, semester)));
    return { perAspect, overall };
  }, [students, semester]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-600">
          Penilaian 5 aspek praktik shalat wajib (rentang nilai 0–100) — Semester {semester}
        </div>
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

      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="table-scroll overflow-auto max-h-[calc(100vh-260px)] min-h-[400px]">
          <table className="border-separate border-spacing-0 text-xs w-max min-w-full">
            <thead>
              <tr className="h-[46px]">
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

                {SHALAT_ASPECTS.map((aspect) => (
                  <th
                    key={aspect.key}
                    title={aspect.label}
                    className="sticky top-0 z-20 min-w-[140px] bg-sky-900 text-white font-semibold text-center border-b border-r border-sky-800 px-2.5"
                  >
                    {aspect.label}
                  </th>
                ))}

                <th className="sticky top-0 z-20 w-[96px] min-w-[96px] bg-teal-900 text-white font-semibold text-center border-b border-r border-teal-800 px-2">
                  Nilai Akhir
                </th>
                <th className="sticky top-0 z-20 w-[130px] min-w-[130px] bg-teal-900 text-white font-semibold text-center border-b border-r border-teal-800 px-2">
                  Keterangan
                </th>
                <th className="sticky top-0 z-20 min-w-[210px] bg-sky-950 text-white font-semibold text-left border-b border-sky-900 px-3">
                  Catatan Praktik
                </th>
              </tr>
            </thead>

            <tbody>
              {students.map((student) => {
                const arr = student.shalat?.[semester] || [null, null, null, null, null];
                const avg = calcShalatAverage(student, semester);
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

                    {SHALAT_ASPECTS.map((aspect, idx) => {
                      const val = arr[idx] ?? null;
                      const below = val !== null && val < kktp;
                      return (
                        <td
                          key={aspect.key}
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
                                onUpdateShalatScore(student.no, idx, null);
                              } else {
                                const parsed = parseScoreInput(raw);
                                if (parsed !== null) onUpdateShalatScore(student.no, idx, parsed);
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
                        value={student.shalatNotes?.[semester] || ''}
                        onChange={(e) => onUpdateShalatNote(student.no, e.target.value)}
                        placeholder="Catatan gerakan / bacaan shalat..."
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
                {footerAvgs.perAspect.map((val, idx) => (
                  <td
                    key={idx}
                    className="sticky bottom-0 z-20 bg-sky-950 border-t border-r border-sky-800 text-center font-mono-num"
                  >
                    {formatScore(val)}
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
