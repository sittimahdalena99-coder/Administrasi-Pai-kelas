import React, { useMemo, useState } from 'react';
import { CalendarDays, CheckCheck } from 'lucide-react';
import { SEMESTER_MONTHS } from '../data/kurikulumMerdekaTP';
import {
  AttendanceCode,
  Gender,
  KelasLevel,
  MonthMeta,
  RombelLetter,
  SemesterNumber,
  StudentRecord,
} from '../types/pai';
import {
  averageNumbers,
  calcAttendanceSummary,
  calcMonthlyAttendanceBarStats,
  formatScore,
} from '../utils/calculations';
import { StudentNameCell } from './StudentNameCell';

interface DaftarHadirTableProps {
  students: StudentRecord[];
  monthMeta: Record<string, MonthMeta>;
  kelas: KelasLevel;
  rombel: RombelLetter;
  semester: SemesterNumber;
  onUpdateIdentity: (no: number, field: 'name' | 'gender', value: string) => void;
  onUpdateAttendance: (no: number, month: string, pIdx: number, code: AttendanceCode) => void;
  onMarkAllPresent: (month: string, pIdx: number) => void;
  onUpdateMonthDate: (month: string, pIdx: number, dateStr: string) => void;
}

function getAttendanceCellClass(code: AttendanceCode): string {
  switch (code) {
    case 'H':
      return 'bg-emerald-50 text-emerald-800 font-semibold';
    case 'S':
      return 'bg-amber-50 text-amber-800 font-semibold';
    case 'I':
      return 'bg-sky-50 text-sky-800 font-semibold';
    case 'A':
      return 'bg-rose-50 text-rose-700 font-semibold';
    default:
      return 'bg-transparent text-slate-400';
  }
}

export function DaftarHadirTable({
  students,
  monthMeta,
  kelas,
  rombel,
  semester,
  onUpdateIdentity,
  onUpdateAttendance,
  onMarkAllPresent,
  onUpdateMonthDate,
}: DaftarHadirTableProps) {
  const allMonths = SEMESTER_MONTHS[semester];
  const [focusedMonth, setFocusedMonth] = useState<'all' | string>('all');

  const activeFocusedMonth =
    focusedMonth !== 'all' && allMonths.includes(focusedMonth) ? focusedMonth : 'all';

  const visibleMonths = useMemo(() => {
    if (activeFocusedMonth === 'all') return allMonths;
    return [activeFocusedMonth];
  }, [allMonths, activeFocusedMonth]);

  const monthBars = useMemo(() => {
    return allMonths.map((month, idx) => ({
      index: idx + 1,
      ...calcMonthlyAttendanceBarStats(students, month),
    }));
  }, [allMonths, students]);

  const footerSummary = useMemo(() => {
    const meetingHCounts: Record<string, number> = {};
    for (const month of visibleMonths) {
      for (let pIdx = 0; pIdx < 5; pIdx++) {
        meetingHCounts[`${month}-${pIdx}`] = students.filter(
          (s) => s.monthlyAttendance?.[month]?.[pIdx] === 'H'
        ).length;
      }
    }

    let totalH = 0;
    let totalS = 0;
    let totalI = 0;
    let totalA = 0;
    const pcts: Array<number | null> = [];

    for (const s of students) {
      const recap = calcAttendanceSummary(s, semester);
      totalH += recap.H;
      totalS += recap.S;
      totalI += recap.I;
      totalA += recap.A;
      pcts.push(recap.percentage);
    }

    return {
      meetingHCounts,
      totalH,
      totalS,
      totalI,
      totalA,
      avgPct: averageNumbers(pcts),
    };
  }, [students, visibleMonths, semester]);

  return (
    <div className="space-y-3">
      {/* 6 Bar Bulan Semester 1 (Juli-Desember) / Semester 2 (Januari-Juni) */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-sky-700" />
            <h2 className="text-xs font-semibold text-slate-800">
              6 Bar Bulan Absensi — Semester {semester} (
              {semester === 1 ? 'Juli – Desember' : 'Januari – Juni'})
            </h2>
          </div>
          <span className="text-[11px] text-slate-500">
            Klik bar bulan untuk fokus 1 bulan atau tampilkan semua 6 bulan
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {monthBars.map((bar) => {
            const isSelected = activeFocusedMonth === bar.month;
            const pct = bar.percentage;
            const barWidth = pct !== null ? Math.max(4, Math.min(100, pct)) : 0;

            return (
              <button
                key={bar.month}
                type="button"
                onClick={() =>
                  setFocusedMonth((prev) => (prev === bar.month ? 'all' : bar.month))
                }
                className={`text-left rounded-lg border p-2.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-sky-900 text-white border-sky-900 shadow-sm ring-2 ring-sky-500/30'
                    : activeFocusedMonth === 'all'
                    ? 'bg-sky-50/50 hover:bg-sky-50 text-slate-800 border-sky-200'
                    : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span
                    className={`text-xs font-bold tracking-tight ${
                      isSelected ? 'text-white' : 'text-sky-950'
                    }`}
                  >
                    {bar.month}
                  </span>
                  <span
                    className={`text-[10px] font-mono-num px-1.5 py-0.5 rounded ${
                      isSelected
                        ? 'bg-sky-800 text-sky-100'
                        : 'bg-white text-sky-800 border border-sky-200'
                    }`}
                  >
                    Bln {bar.index}
                  </span>
                </div>

                {/* Progress Bar Bulan */}
                <div
                  className={`w-full h-2 rounded-full overflow-hidden mb-1.5 ${
                    isSelected ? 'bg-sky-800' : 'bg-slate-200'
                  }`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      pct === null
                        ? 'bg-transparent'
                        : pct >= 85
                        ? isSelected
                          ? 'bg-emerald-400'
                          : 'bg-emerald-500'
                        : pct >= 70
                        ? isSelected
                          ? 'bg-sky-300'
                          : 'bg-sky-500'
                        : 'bg-amber-500'
                    }`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono-num">
                  <span className={isSelected ? 'text-sky-100 font-semibold' : 'text-slate-700 font-semibold'}>
                    {pct !== null ? `${formatScore(pct)}%` : 'Belum diisi'}
                  </span>
                  <span className={isSelected ? 'text-sky-200' : 'text-slate-500'}>
                    {bar.filledMeetings}/5 P
                  </span>
                </div>

                <div
                  className={`mt-1 pt-1 border-t flex items-center justify-between text-[10px] font-mono-num ${
                    isSelected ? 'border-sky-800 text-sky-100' : 'border-slate-200/80 text-slate-500'
                  }`}
                >
                  <span>H:{bar.H}</span>
                  <span>S:{bar.S}</span>
                  <span>I:{bar.I}</span>
                  <span>A:{bar.A}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-slate-500 mr-1">Tampilan Bulan:</span>
          <button
            type="button"
            onClick={() => setFocusedMonth('all')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              activeFocusedMonth === 'all'
                ? 'bg-sky-900 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            Semua (6 Bulan)
          </button>
          {allMonths.map((month) => (
            <button
              key={month}
              type="button"
              onClick={() => setFocusedMonth(month)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                activeFocusedMonth === month
                  ? 'bg-sky-900 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {month}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <span>
            <strong className="text-emerald-700">H</strong> Hadir
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>
            <strong className="text-amber-700">S</strong> Sakit
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>
            <strong className="text-sky-700">I</strong> Izin
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>
            <strong className="text-rose-700">A</strong> Alpa
          </span>
        </div>
      </div>

      {/* Scrollable Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="table-scroll overflow-auto max-h-[calc(100vh-310px)] min-h-[400px]">
          <table className="border-separate border-spacing-0 text-xs w-max min-w-full">
            <thead>
              {/* Tier 1: Bulan (6 Bulan per Semester) */}
              <tr className="h-[34px]">
                <th
                  rowSpan={4}
                  className="sticky top-0 left-0 z-30 w-[44px] min-w-[44px] max-w-[44px] bg-sky-950 text-white font-semibold text-center border-b border-r border-sky-900 px-1"
                >
                  No
                </th>
                <th
                  rowSpan={4}
                  className="sticky top-0 md:left-[44px] z-30 w-[310px] min-w-[310px] max-w-[310px] bg-sky-950 text-white font-semibold text-left border-b border-r border-sky-900 px-3"
                >
                  Nama Siswa ({kelas}
                  {rombel})
                </th>
                <th
                  rowSpan={4}
                  className="sticky top-0 md:left-[354px] z-30 w-[52px] min-w-[52px] max-w-[52px] bg-sky-950 text-white font-semibold text-center border-b border-r border-sky-800 px-1 shadow-[3px_0_8px_-3px_rgba(12,74,110,0.25)]"
                >
                  L/P
                </th>

                {visibleMonths.map((month) => {
                  const monthNumber = allMonths.indexOf(month) + 1;
                  return (
                    <th
                      key={month}
                      colSpan={5}
                      className="sticky top-0 z-20 bg-sky-900 text-white font-semibold text-left border-b border-r border-sky-800 px-2.5 whitespace-nowrap"
                    >
                      <span className="text-sky-200 mr-1.5">
                        Smt {semester} · Bulan {monthNumber}:
                      </span>
                      <span className="font-bold">{month}</span>
                    </th>
                  );
                })}

                <th
                  colSpan={5}
                  className="sticky top-0 z-20 bg-teal-900 text-white font-semibold text-center border-b border-teal-800 px-3 whitespace-nowrap"
                >
                  Rekap Kehadiran Semester {semester} (6 Bulan)
                </th>
              </tr>

              {/* Tier 2: Ringkasan bar per bulan */}
              <tr className="h-[32px]">
                {visibleMonths.map((month) => {
                  const stats = monthBars.find((b) => b.month === month);
                  return (
                    <th
                      key={`h-month-sub-${month}`}
                      colSpan={5}
                      className="sticky top-[34px] z-20 bg-sky-800 text-sky-100 font-medium text-left border-b border-r border-sky-700 px-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span>Pertemuan P1 – P5</span>
                        <span className="font-mono-num text-sky-200">
                          {stats && stats.percentage !== null
                            ? `Hadir ${formatScore(stats.percentage)}% (${stats.filledMeetings}/5 P)`
                            : 'Belum ada absen'}
                        </span>
                      </div>
                    </th>
                  );
                })}
                <th
                  colSpan={5}
                  className="sticky top-[34px] z-20 bg-teal-800 text-teal-100 text-[11px] font-medium text-center border-b border-teal-700 px-2 whitespace-nowrap"
                >
                  Bobot 20% ke Nilai Akhir
                </th>
              </tr>

              {/* Tier 3: P1..P5 + Hadir Semua */}
              <tr className="h-[42px]">
                {visibleMonths.map((month) => (
                  <React.Fragment key={`hadir-sub-${month}`}>
                    {[0, 1, 2, 3, 4].map((pIdx) => (
                      <th
                        key={`hp-${month}-${pIdx}`}
                        className="sticky top-[66px] z-20 w-[98px] min-w-[98px] bg-sky-50 text-sky-950 font-semibold text-center border-b border-r border-slate-200 px-1 py-1"
                      >
                        <div className="flex items-center justify-center gap-1.5">
                          <span>P{pIdx + 1}</span>
                          <button
                            type="button"
                            onClick={() => onMarkAllPresent(month, pIdx)}
                            title={`Tandai Hadir Semua pada Bulan ${month} Pertemuan ${pIdx + 1}`}
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-medium text-teal-800 bg-teal-100/80 hover:bg-teal-200 rounded-sm transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <CheckCheck className="w-2.5 h-2.5" />
                            <span>Hadir</span>
                          </button>
                        </div>
                      </th>
                    ))}
                  </React.Fragment>
                ))}

                <th
                  rowSpan={2}
                  className="sticky top-[66px] z-20 w-[48px] min-w-[48px] bg-emerald-50 text-emerald-900 font-semibold text-center border-b border-r border-slate-200 px-1"
                >
                  H
                </th>
                <th
                  rowSpan={2}
                  className="sticky top-[66px] z-20 w-[48px] min-w-[48px] bg-amber-50 text-amber-900 font-semibold text-center border-b border-r border-slate-200 px-1"
                >
                  S
                </th>
                <th
                  rowSpan={2}
                  className="sticky top-[66px] z-20 w-[48px] min-w-[48px] bg-sky-50 text-sky-900 font-semibold text-center border-b border-r border-slate-200 px-1"
                >
                  I
                </th>
                <th
                  rowSpan={2}
                  className="sticky top-[66px] z-20 w-[48px] min-w-[48px] bg-rose-50 text-rose-900 font-semibold text-center border-b border-r border-slate-200 px-1"
                >
                  A
                </th>
                <th
                  rowSpan={2}
                  className="sticky top-[66px] z-20 w-[92px] min-w-[92px] bg-teal-50 text-teal-950 font-bold text-center border-b border-slate-200 px-2 whitespace-nowrap"
                >
                  Hadir (%)
                </th>
              </tr>

              {/* Tier 4: Tanggal per Pertemuan P1..P5 */}
              <tr className="h-[30px]">
                {visibleMonths.map((month) => {
                  const dates = monthMeta[month]?.dates || ['', '', '', '', ''];
                  return [0, 1, 2, 3, 4].map((pIdx) => (
                    <th
                      key={`h-date-${month}-${pIdx}`}
                      className="sticky top-[108px] z-20 bg-slate-100 border-b border-r border-slate-200 px-1 py-0.5 font-normal"
                    >
                      <input
                        type="date"
                        value={dates[pIdx] || ''}
                        onChange={(e) => onUpdateMonthDate(month, pIdx, e.target.value)}
                        title={`Tanggal Bulan ${month} Pertemuan ${pIdx + 1}`}
                        aria-label={`Tanggal Daftar Hadir Bulan ${month} Pertemuan ${pIdx + 1}`}
                        className="w-full text-[10px] font-mono-num text-slate-700 bg-white border border-slate-200 rounded px-1 py-0.5 focus:outline-none focus:border-sky-600"
                      />
                    </th>
                  ));
                })}
              </tr>
            </thead>

            <tbody>
              {students.map((student) => {
                const recap = calcAttendanceSummary(student, semester);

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
                        aria-label={`Jenis kelamin siswa nomor ${student.no}`}
                        className="w-full h-[30px] text-xs font-medium text-center text-slate-700 bg-transparent rounded-md hover:bg-slate-100/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600/30 cursor-pointer"
                      >
                        <option value="">-</option>
                        <option value="L">L</option>
                        <option value="P">P</option>
                      </select>
                    </td>

                    {visibleMonths.map((month) => {
                      const attRow = student.monthlyAttendance?.[month] || ['', '', '', '', ''];
                      return (
                        <React.Fragment key={`att-${student.no}-${month}`}>
                          {[0, 1, 2, 3, 4].map((pIdx) => {
                            const code = attRow[pIdx] || '';
                            return (
                              <td
                                key={`att-cell-${month}-${pIdx}`}
                                className={`border-b border-r border-slate-200 p-0.5 ${
                                  code === '' ? 'bg-white group-hover:bg-sky-50/40' : ''
                                }`}
                              >
                                <select
                                  value={code}
                                  onChange={(e) =>
                                    onUpdateAttendance(
                                      student.no,
                                      month,
                                      pIdx,
                                      e.target.value as AttendanceCode
                                    )
                                  }
                                  aria-label={`Kehadiran ${student.name || `No ${student.no}`} Bulan ${month} P${pIdx + 1}`}
                                  className={`w-full h-[30px] text-center font-mono-num text-xs rounded-sm focus:outline-none focus:ring-2 focus:ring-sky-600/40 cursor-pointer ${getAttendanceCellClass(
                                    code
                                  )}`}
                                >
                                  <option value="">- Pilih -</option>
                                  <option value="H">H (Hadir)</option>
                                  <option value="S">S (Sakit)</option>
                                  <option value="I">I (Izin)</option>
                                  <option value="A">A (Alpa)</option>
                                </select>
                              </td>
                            );
                          })}
                        </React.Fragment>
                      );
                    })}

                    <td className="border-b border-r border-slate-200 text-center font-mono-num font-semibold text-emerald-800 bg-emerald-50/40">
                      {recap.H}
                    </td>
                    <td className="border-b border-r border-slate-200 text-center font-mono-num font-semibold text-amber-800 bg-amber-50/40">
                      {recap.S}
                    </td>
                    <td className="border-b border-r border-slate-200 text-center font-mono-num font-semibold text-sky-800 bg-sky-50/40">
                      {recap.I}
                    </td>
                    <td className="border-b border-r border-slate-200 text-center font-mono-num font-semibold text-rose-700 bg-rose-50/40">
                      {recap.A}
                    </td>
                    <td className="border-b border-slate-200 px-2 text-center font-mono-num font-bold text-teal-950 bg-teal-50/60">
                      {recap.percentage !== null ? `${formatScore(recap.percentage)}%` : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>

            <tfoot>
              <tr className="h-[40px] bg-sky-950 text-white font-semibold">
                <td className="sticky bottom-0 left-0 z-30 bg-sky-950 border-t border-r border-sky-800" />
                <td className="sticky bottom-0 md:left-[44px] z-30 bg-sky-950 border-t border-r border-sky-800 px-3 text-left whitespace-nowrap">
                  Total Hadir / Rekap {kelas}
                  {rombel}
                </td>
                <td className="sticky bottom-0 md:left-[354px] z-30 bg-sky-950 border-t border-r border-sky-800 shadow-[3px_0_8px_-3px_rgba(12,74,110,0.3)]" />

                {visibleMonths.map((month) => (
                  <React.Fragment key={`foot-att-${month}`}>
                    {[0, 1, 2, 3, 4].map((pIdx) => (
                      <td
                        key={`foot-cell-${month}-${pIdx}`}
                        className="sticky bottom-0 z-20 bg-sky-950 border-t border-r border-sky-800 text-center font-mono-num px-1"
                      >
                        {footerSummary.meetingHCounts[`${month}-${pIdx}`]}
                      </td>
                    ))}
                  </React.Fragment>
                ))}

                <td className="sticky bottom-0 z-20 bg-teal-900 border-t border-r border-teal-800 text-center font-mono-num">
                  {footerSummary.totalH}
                </td>
                <td className="sticky bottom-0 z-20 bg-teal-900 border-t border-r border-teal-800 text-center font-mono-num">
                  {footerSummary.totalS}
                </td>
                <td className="sticky bottom-0 z-20 bg-teal-900 border-t border-r border-teal-800 text-center font-mono-num">
                  {footerSummary.totalI}
                </td>
                <td className="sticky bottom-0 z-20 bg-teal-900 border-t border-r border-teal-800 text-center font-mono-num">
                  {footerSummary.totalA}
                </td>
                <td className="sticky bottom-0 z-20 bg-teal-800 border-t border-teal-700 text-center font-mono-num px-2">
                  {footerSummary.avgPct !== null ? `${formatScore(footerSummary.avgPct)}%` : '-'}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
