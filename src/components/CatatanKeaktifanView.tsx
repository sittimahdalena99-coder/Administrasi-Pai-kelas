import { useMemo, useState } from 'react';
import { Calendar, Sparkles } from 'lucide-react';
import { KEAKTIFAN_QUICK_NOTES, ROMBEL_LIST } from '../data/kurikulumMerdekaTP';
import {
  Gender,
  KeaktifanLevel,
  KelasLevel,
  RombelLetter,
  SemesterNumber,
  StudentRecord,
} from '../types/pai';
import { StudentNameCell } from './StudentNameCell';

interface CatatanKeaktifanViewProps {
  students: StudentRecord[];
  kelas: KelasLevel;
  rombel: RombelLetter;
  semester: SemesterNumber;
  onSelectKelas: (k: KelasLevel) => void;
  onSelectRombel: (r: RombelLetter) => void;
  onUpdateIdentity: (no: number, field: 'name' | 'gender', value: string) => void;
  onUpdateKeaktifanField: (
    no: number,
    field: 'level' | 'date' | 'note',
    value: string
  ) => void;
  onSetAllKeaktifanDateToday: () => void;
}

function getLevelSelectClass(level: KeaktifanLevel): string {
  switch (level) {
    case 'Menulis Lengkap':
      return 'bg-blue-50 text-blue-800 border-blue-200 font-semibold';
    case 'Kurang Lengkap':
      return 'bg-amber-50 text-amber-800 border-amber-200 font-semibold';
    case 'Tidak Menulis':
      return 'bg-rose-50 text-rose-700 border-rose-200 font-semibold';
    default:
      return 'bg-transparent text-slate-500 border-transparent';
  }
}

export function CatatanKeaktifanView({
  students,
  kelas,
  rombel,
  semester,
  onSelectKelas,
  onSelectRombel,
  onUpdateIdentity,
  onUpdateKeaktifanField,
  onSetAllKeaktifanDateToday,
}: CatatanKeaktifanViewProps) {
  const [levelFilter, setLevelFilter] = useState<'Semua' | KeaktifanLevel>('Semua');

  const summary = useMemo(() => {
    let menulisLengkap = 0;
    let kurangLengkap = 0;
    let tidakMenulis = 0;

    for (const s of students) {
      if (s.name.trim() === '') continue;
      const rec = s.keaktifan?.[semester];
      if (!rec) continue;
      if (rec.level === 'Menulis Lengkap') menulisLengkap++;
      else if (rec.level === 'Kurang Lengkap') kurangLengkap++;
      else if (rec.level === 'Tidak Menulis') tidakMenulis++;
    }

    return {
      menulisLengkap,
      kurangLengkap,
      tidakMenulis,
    };
  }, [students, semester]);

  const filteredStudents = useMemo(() => {
    if (levelFilter === 'Semua') return students;
    return students.filter((s) => (s.keaktifan?.[semester]?.level || '') === levelFilter);
  }, [students, semester, levelFilter]);

  return (
    <div className="space-y-3">
      {/* Khusus Kelas 1 Banner & Aksi Cepat */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-sky-900 text-white text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Khusus Kelas 1</span>
          </div>

          {kelas === 1 ? (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-500">Pilih Rombel Kelas 1:</span>
              {ROMBEL_LIST.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onSelectRombel(r)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                    rombel === r
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  1{r}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span>
                Menu ini difokuskan untuk pencatatan keaktifan siswa <strong>Kelas 1 (1A–1D)</strong>.
              </span>
              <button
                type="button"
                onClick={() => {
                  onSelectKelas(1);
                  onSelectRombel('A');
                }}
                className="px-2.5 py-1 text-xs font-medium text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-md cursor-pointer"
              >
                Buka Kelas 1A
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSetAllKeaktifanDateToday}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Isi Tanggal Hari Ini</span>
          </button>
        </div>
      </div>

      {/* Filter & Legend Predikat */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setLevelFilter('Semua')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              levelFilter === 'Semua'
                ? 'bg-sky-900 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            Semua ({students.filter((s) => s.name.trim() !== '').length || 30})
          </button>
          <button
            type="button"
            onClick={() => setLevelFilter('Menulis Lengkap')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              levelFilter === 'Menulis Lengkap'
                ? 'bg-blue-700 text-white'
                : 'bg-white text-blue-700 border border-blue-200 hover:bg-blue-50'
            }`}
          >
            Menulis Lengkap ({summary.menulisLengkap})
          </button>
          <button
            type="button"
            onClick={() => setLevelFilter('Kurang Lengkap')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              levelFilter === 'Kurang Lengkap'
                ? 'bg-amber-600 text-white'
                : 'bg-white text-amber-700 border border-amber-200 hover:bg-amber-50'
            }`}
          >
            Kurang Lengkap ({summary.kurangLengkap})
          </button>
          <button
            type="button"
            onClick={() => setLevelFilter('Tidak Menulis')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              levelFilter === 'Tidak Menulis'
                ? 'bg-rose-700 text-white'
                : 'bg-white text-rose-700 border border-rose-200 hover:bg-rose-50'
            }`}
          >
            Tidak Menulis ({summary.tidakMenulis})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 text-blue-700 font-medium">
            <span className="inline-block w-3 h-3 rounded-xs bg-blue-100 border border-blue-300" />
            Menulis Lengkap
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-700 font-medium">
            <span className="inline-block w-3 h-3 rounded-xs bg-amber-100 border border-amber-300" />
            Kurang Lengkap
          </span>
          <span className="inline-flex items-center gap-1.5 text-rose-700 font-medium">
            <span className="inline-block w-3 h-3 rounded-xs bg-rose-100 border border-rose-300" />
            Tidak Menulis
          </span>
        </div>
      </div>

      {/* Tabel Catatan Keaktifan */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="table-scroll overflow-auto max-h-[calc(100vh-290px)] min-h-[400px]">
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
                <th className="sticky top-0 z-20 w-[176px] min-w-[176px] bg-teal-900 text-white font-semibold text-center border-b border-r border-teal-800 px-2">
                  Predikat Keaktifan
                </th>
                <th className="sticky top-0 z-20 w-[142px] min-w-[142px] bg-sky-900 text-white font-semibold text-center border-b border-r border-sky-800 px-2">
                  Tanggal
                </th>
                <th className="sticky top-0 z-20 min-w-[360px] bg-sky-950 text-white font-semibold text-left border-b border-sky-900 px-3">
                  Catatan Keaktifan Siswa (Smt {semester})
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-xs text-slate-500 bg-white"
                  >
                    Belum ada siswa dengan predikat <strong>{levelFilter}</strong> pada Kelas {kelas}
                    {rombel}.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const rec = student.keaktifan?.[semester] || {
                    level: '' as KeaktifanLevel,
                    date: '',
                    note: '',
                  };

                  return (
                    <tr key={student.no} className="group min-h-[40px]">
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
                          aria-label={`Jenis kelamin siswa nomor ${student.no}`}
                          className="w-full h-[30px] text-xs font-medium text-center text-slate-700 bg-transparent rounded-md hover:bg-slate-100/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600/30 cursor-pointer"
                        >
                          <option value="">-</option>
                          <option value="L">L</option>
                          <option value="P">P</option>
                        </select>
                      </td>

                      {/* Predikat Keaktifan */}
                      <td className="border-b border-r border-slate-200 p-1 bg-white group-hover:bg-sky-50/30">
                        <select
                          value={rec.level}
                          onChange={(e) =>
                            onUpdateKeaktifanField(student.no, 'level', e.target.value)
                          }
                          aria-label={`Predikat keaktifan ${student.name || `No ${student.no}`}`}
                          className={`w-full h-[30px] px-2 text-xs rounded border focus:outline-none focus:ring-2 focus:ring-sky-600/30 cursor-pointer ${getLevelSelectClass(
                            rec.level
                          )}`}
                        >
                          <option value="">- Pilih -</option>
                          <option value="Menulis Lengkap">Menulis Lengkap</option>
                          <option value="Kurang Lengkap">Kurang Lengkap</option>
                          <option value="Tidak Menulis">Tidak Menulis</option>
                        </select>
                      </td>

                      {/* Tanggal */}
                      <td className="border-b border-r border-slate-200 p-1 bg-white group-hover:bg-sky-50/30">
                        <input
                          type="date"
                          value={rec.date}
                          onChange={(e) =>
                            onUpdateKeaktifanField(student.no, 'date', e.target.value)
                          }
                          aria-label={`Tanggal catatan keaktifan ${student.name || `No ${student.no}`}`}
                          className="w-full h-[28px] text-[11px] font-mono-num text-slate-700 bg-slate-50 border border-slate-200 rounded px-1.5 focus:bg-white focus:outline-none focus:border-sky-600"
                        />
                      </td>

                      {/* Catatan Keaktifan + Templat Cepat */}
                      <td className="border-b border-slate-200 p-1 bg-white group-hover:bg-sky-50/30">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={rec.note}
                            onChange={(e) =>
                              onUpdateKeaktifanField(student.no, 'note', e.target.value)
                            }
                            placeholder="Tulis catatan keaktifan siswa..."
                            aria-label={`Catatan keaktifan ${student.name || `No ${student.no}`}`}
                            className="flex-1 min-w-[240px] h-[30px] px-2 text-xs text-slate-700 bg-transparent rounded-sm hover:bg-slate-100/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600/30 placeholder:text-slate-300"
                          />
                          <select
                            value=""
                            onChange={(e) => {
                              if (e.target.value) {
                                onUpdateKeaktifanField(student.no, 'note', e.target.value);
                              }
                            }}
                            title="Pilih templat catatan cepat"
                            aria-label={`Templat catatan cepat ${student.name || `No ${student.no}`}`}
                            className="w-[78px] shrink-0 h-[28px] px-1 text-[11px] font-medium text-sky-900 bg-sky-50 border border-sky-200 rounded hover:bg-sky-100 cursor-pointer"
                          >
                            <option value="">Templat</option>
                            <option value={KEAKTIFAN_QUICK_NOTES[0]}>Lengkap</option>
                            <option value={KEAKTIFAN_QUICK_NOTES[1]}>Kurang</option>
                            <option value={KEAKTIFAN_QUICK_NOTES[2]}>Tidak Tulis</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>

            <tfoot>
              <tr className="h-[40px] bg-sky-950 text-white font-semibold">
                <td className="sticky bottom-0 left-0 z-30 bg-sky-950 border-t border-r border-sky-800" />
                <td className="sticky bottom-0 md:left-[44px] z-30 bg-sky-950 border-t border-r border-sky-800 px-3 text-left whitespace-nowrap">
                  Rekap Keaktifan {kelas}
                  {rombel}
                </td>
                <td className="sticky bottom-0 md:left-[354px] z-30 bg-sky-950 border-t border-r border-sky-800 shadow-[3px_0_8px_-3px_rgba(12,74,110,0.3)]" />
                <td
                  colSpan={3}
                  className="sticky bottom-0 z-20 bg-sky-950 border-t border-sky-800 px-3 text-left text-[11px] font-normal text-sky-200 whitespace-nowrap"
                >
                  Menulis Lengkap: <strong className="text-white">{summary.menulisLengkap}</strong> ·
                  Kurang Lengkap: <strong className="text-white">{summary.kurangLengkap}</strong> ·
                  Tidak Menulis: <strong className="text-white">{summary.tidakMenulis}</strong>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
