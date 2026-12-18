import React, { useMemo, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { SEMESTER_MONTHS } from '../data/kurikulumMerdekaTP';
import {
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
  calcMonthlyScoreBarStats,
  calcNilaiAkhirBab,
  calcNilaiAkhirSemester,
  calcRataFormatifSemester,
  calcRataLM,
  calcRataTahunan,
  formatScore,
  parseScoreInput,
} from '../utils/calculations';
import { StudentNameCell } from './StudentNameCell';

interface RekapNilaiTableProps {
  students: StudentRecord[];
  monthMeta: Record<string, MonthMeta>;
  kelas: KelasLevel;
  rombel: RombelLetter;
  semester: SemesterNumber;
  kktp: number;
  onUpdateIdentity: (no: number, field: 'name' | 'gender', value: string) => void;
  onUpdateScore: (
    no: number,
    month: string,
    target: 'p0' | 'p1' | 'p2' | 'p3' | 'p4' | 'formatif',
    value: number | null
  ) => void;
  onUpdateSAS: (no: number, semester: SemesterNumber, value: number | null) => void;
  onUpdateMonthDate: (month: string, pIdx: number, dateStr: string) => void;
}

function getScoreColorClass(
  val: number | null,
  kktp: number,
  baseBg = 'bg-white group-hover:bg-slate-50/70'
): string {
  if (val === null) return `text-slate-800 ${baseBg}`;
  if (val < kktp) return 'text-rose-700 font-semibold bg-rose-50';
  return 'text-blue-700 font-semibold bg-blue-50/70';
}

export function RekapNilaiTable({
  students,
  monthMeta,
  kelas,
  rombel,
  semester,
  kktp,
  onUpdateIdentity,
  onUpdateScore,
  onUpdateSAS,
  onUpdateMonthDate,
}: RekapNilaiTableProps) {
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
      ...calcMonthlyScoreBarStats(students, month, kktp),
    }));
  }, [allMonths, students, kktp]);

  const classAverages = useMemo(() => {
    const perMonth: Record<
      string,
      {
        p: [number | null, number | null, number | null, number | null, number | null];
        rataLM: number | null;
        formatif: number | null;
        naBulan: number | null;
      }
    > = {};

    for (const month of visibleMonths) {
      perMonth[month] = {
        p: [0, 1, 2, 3, 4].map((idx) =>
          averageNumbers(students.map((s) => s.monthlyScores?.[month]?.p[idx] ?? null))
        ) as [number | null, number | null, number | null, number | null, number | null],
        rataLM: averageNumbers(students.map((s) => calcRataLM(s.monthlyScores?.[month]))),
        formatif: averageNumbers(students.map((s) => s.monthlyScores?.[month]?.formatif ?? null)),
        naBulan: averageNumbers(students.map((s) => calcNilaiAkhirBab(s.monthlyScores?.[month]))),
      };
    }

    return {
      perMonth,
      rataFormatifSmt: averageNumbers(students.map((s) => calcRataFormatifSemester(s, semester))),
      sas: averageNumbers(students.map((s) => (semester === 1 ? s.sas1 : s.sas2))),
      hadirPct: averageNumbers(students.map((s) => calcAttendanceSummary(s, semester).percentage)),
      naSmt1: averageNumbers(students.map((s) => calcNilaiAkhirSemester(s, 1))),
      naSmt2: averageNumbers(students.map((s) => calcNilaiAkhirSemester(s, 2))),
      annual: averageNumbers(students.map((s) => calcRataTahunan(s))),
    };
  }, [students, visibleMonths, semester]);

  const handleScoreChange = (
    no: number,
    month: string,
    target: 'p0' | 'p1' | 'p2' | 'p3' | 'p4' | 'formatif',
    raw: string
  ) => {
    if (raw.trim() === '') {
      onUpdateScore(no, month, target, null);
      return;
    }
    const parsed = parseScoreInput(raw);
    if (parsed !== null) {
      onUpdateScore(no, month, target, parsed);
    }
  };

  const handleSASChange = (no: number, raw: string) => {
    if (raw.trim() === '') {
      onUpdateSAS(no, semester, null);
      return;
    }
    const parsed = parseScoreInput(raw);
    if (parsed !== null) {
      onUpdateSAS(no, semester, parsed);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const current = e.currentTarget;
      const rowStr = current.dataset.row;
      const colStr = current.dataset.col;
      if (!rowStr || !colStr) return;
      const rowIdx = Number(rowStr);
      const delta = e.key === 'ArrowUp' ? -1 : 1;
      const nextEl = document.querySelector<HTMLInputElement>(
        `input[data-row="${rowIdx + delta}"][data-col="${colStr}"]`
      );
      if (nextEl) {
        e.preventDefault();
        nextEl.focus();
        nextEl.select();
      }
    }
  };

  return (
    <div className="space-y-3">
      {/* 6 Bar Bulan Semester 1 (Juli-Desember) / Semester 2 (Januari-Juni) */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-sky-700" />
            <h2 className="text-xs font-semibold text-slate-800">
              6 Bar Bulan Rekap Nilai — Semester {semester} (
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
            const avg = bar.avgScore;
            const barWidth = avg !== null ? Math.max(4, Math.min(100, avg)) : 0;
            const isBelowKktp = avg !== null && avg < kktp;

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

                {/* Progress Bar Nilai Rata-rata Bulan */}
                <div
                  className={`w-full h-2 rounded-full overflow-hidden mb-1.5 ${
                    isSelected ? 'bg-sky-800' : 'bg-slate-200'
                  }`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      avg === null
                        ? 'bg-transparent'
                        : isBelowKktp
                        ? isSelected
                          ? 'bg-rose-400'
                          : 'bg-rose-500'
                        : isSelected
                        ? 'bg-blue-300'
                        : 'bg-blue-600'
                    }`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono-num">
                  <span
                    className={`font-semibold ${
                      isSelected
                        ? avg !== null && isBelowKktp
                          ? 'text-rose-200'
                          : 'text-sky-100'
                        : avg === null
                        ? 'text-slate-500'
                        : isBelowKktp
                        ? 'text-rose-700'
                        : 'text-blue-700'
                    }`}
                  >
                    {avg !== null ? `Rata ${formatScore(avg)}` : 'Belum diisi'}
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
                  <span className={isSelected ? 'text-blue-200' : 'text-blue-700'}>
                    Tuntas:{bar.tuntasCount}
                  </span>
                  <span className={isSelected ? 'text-rose-200' : 'text-rose-700'}>
                    Kurang:{bar.kurangCount}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-toolbar: Month Focus & Legend */}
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
          <span className="font-medium text-slate-700">
            Bobot Nilai: Formatif 50% · SAS 30% · Hadir 20%
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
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

      {/* Scrollable Spreadsheet Viewport */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="table-scroll overflow-auto max-h-[calc(100vh-310px)] min-h-[400px]">
          <table className="border-separate border-spacing-0 text-xs w-max min-w-full">
            <thead>
              {/* Tier 1: Bulan Header (6 Bulan per Semester) */}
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
                      colSpan={8}
                      className="sticky top-0 z-20 bg-sky-900 text-white font-semibold text-left border-b border-r border-sky-800 px-3 whitespace-nowrap"
                    >
                      <span className="text-sky-200 mr-1.5">
                        Smt {semester} · Bulan {monthNumber}:
                      </span>
                      <span className="font-bold">{month}</span>
                    </th>
                  );
                })}

                <th
                  colSpan={3}
                  className="sticky top-0 z-20 bg-indigo-950 text-white font-semibold text-center border-b border-r border-indigo-900 px-3 whitespace-nowrap"
                >
                  Evaluasi Akhir Smt {semester} (SAS)
                </th>

                <th
                  colSpan={3}
                  className="sticky top-0 z-20 bg-teal-900 text-white font-semibold text-center border-b border-teal-800 px-3 whitespace-nowrap"
                >
                  Rekapitulasi Nilai Akhir
                </th>
              </tr>

              {/* Tier 2: Ringkasan per Bulan */}
              <tr className="h-[32px]">
                {visibleMonths.map((month) => {
                  const stats = monthBars.find((b) => b.month === month);
                  return (
                    <th
                      key={`month-sub-${month}`}
                      colSpan={8}
                      className="sticky top-[34px] z-20 bg-sky-800 text-sky-100 font-medium text-left border-b border-r border-sky-700 px-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span>Pertemuan P1 – P5 &amp; Formatif ({month})</span>
                        <span className="font-mono-num text-sky-200">
                          {stats && stats.avgScore !== null
                            ? `Rata: ${formatScore(stats.avgScore)} (${stats.filledMeetings}/5 P)`
                            : 'Belum ada nilai'}
                        </span>
                      </div>
                    </th>
                  );
                })}
                <th
                  colSpan={3}
                  className="sticky top-[34px] z-20 bg-indigo-900 text-indigo-100 text-[11px] font-medium text-center border-b border-r border-indigo-800 px-2 whitespace-nowrap"
                >
                  Formatif 50% · SAS 30% · Hadir 20%
                </th>
                <th
                  colSpan={3}
                  className="sticky top-[34px] z-20 bg-teal-800 text-teal-100 text-[11px] font-medium text-center border-b border-teal-700 px-2 whitespace-nowrap"
                >
                  Akhir Semester &amp; Tahunan
                </th>
              </tr>

              {/* Tier 3: P1..P5, Rata LM, Formatif, NA Bulan + SAS + Rekap */}
              <tr className="h-[32px]">
                {visibleMonths.map((month) => (
                  <React.Fragment key={`sub-${month}`}>
                    {[1, 2, 3, 4, 5].map((pNum) => (
                      <th
                        key={`p-${month}-${pNum}`}
                        className="sticky top-[66px] z-20 w-[98px] min-w-[98px] bg-sky-50 text-sky-950 font-semibold text-center border-b border-r border-slate-200 px-1"
                      >
                        P{pNum}
                      </th>
                    ))}
                    <th
                      rowSpan={2}
                      className="sticky top-[66px] z-20 w-[70px] min-w-[70px] bg-sky-100/80 text-sky-950 font-semibold text-center border-b border-r border-slate-200 px-1.5 whitespace-nowrap"
                    >
                      Rata LM
                    </th>
                    <th
                      rowSpan={2}
                      className="sticky top-[66px] z-20 w-[86px] min-w-[86px] bg-sky-50 text-sky-950 font-semibold text-center border-b border-r border-slate-200 px-1.5 whitespace-nowrap"
                    >
                      Formatif
                    </th>
                    <th
                      rowSpan={2}
                      className="sticky top-[66px] z-20 w-[82px] min-w-[82px] bg-teal-50 text-teal-950 font-semibold text-center border-b border-r border-slate-300 px-1.5 whitespace-nowrap"
                    >
                      NA Bulan
                    </th>
                  </React.Fragment>
                ))}

                <th
                  rowSpan={2}
                  className="sticky top-[66px] z-20 w-[88px] min-w-[88px] bg-indigo-50 text-indigo-950 font-semibold text-center border-b border-r border-slate-200 px-1.5 whitespace-nowrap"
                  title="Rata-rata Nilai Akhir 6 Bulan (Bobot 50%)"
                >
                  Formatif (50%)
                </th>
                <th
                  rowSpan={2}
                  className="sticky top-[66px] z-20 w-[88px] min-w-[88px] bg-indigo-100/80 text-indigo-950 font-bold text-center border-b border-r border-slate-200 px-1.5 whitespace-nowrap"
                  title={`Sumatif Akhir Semester ${semester} (Bobot 30%)`}
                >
                  SAS Smt {semester} (30%)
                </th>
                <th
                  rowSpan={2}
                  className="sticky top-[66px] z-20 w-[84px] min-w-[84px] bg-indigo-50 text-indigo-950 font-semibold text-center border-b border-r border-slate-300 px-1.5 whitespace-nowrap"
                  title="Persentase Kehadiran 6 Bulan Semester (Bobot 20%)"
                >
                  Hadir (20%)
                </th>

                <th
                  rowSpan={2}
                  className="sticky top-[66px] z-20 w-[78px] min-w-[78px] bg-teal-50 text-teal-950 font-semibold text-center border-b border-r border-slate-200 px-1.5 whitespace-nowrap"
                >
                  NA Smt 1
                </th>
                <th
                  rowSpan={2}
                  className="sticky top-[66px] z-20 w-[78px] min-w-[78px] bg-teal-50 text-teal-950 font-semibold text-center border-b border-r border-slate-200 px-1.5 whitespace-nowrap"
                >
                  NA Smt 2
                </th>
                <th
                  rowSpan={2}
                  className="sticky top-[66px] z-20 w-[92px] min-w-[92px] bg-teal-100/80 text-teal-950 font-bold text-center border-b border-slate-200 px-2 whitespace-nowrap"
                >
                  Rata Tahunan
                </th>
              </tr>

              {/* Tier 4: Tanggal P1..P5 per Bulan */}
              <tr className="h-[30px]">
                {visibleMonths.map((month) => {
                  const dates = monthMeta[month]?.dates || ['', '', '', '', ''];
                  return [0, 1, 2, 3, 4].map((pIdx) => (
                    <th
                      key={`date-${month}-${pIdx}`}
                      className="sticky top-[98px] z-20 bg-slate-100 border-b border-r border-slate-200 px-1 py-0.5 font-normal"
                    >
                      <input
                        type="date"
                        value={dates[pIdx] || ''}
                        onChange={(e) => onUpdateMonthDate(month, pIdx, e.target.value)}
                        title={`Tanggal Bulan ${month} Pertemuan ${pIdx + 1}`}
                        aria-label={`Tanggal Rekap Nilai Bulan ${month} Pertemuan ${pIdx + 1}`}
                        className="w-full text-[10px] font-mono-num text-slate-700 bg-white border border-slate-200 rounded px-1 py-0.5 focus:outline-none focus:border-sky-600"
                      />
                    </th>
                  ));
                })}
              </tr>
            </thead>

            <tbody>
              {students.map((student, rowIdx) => {
                const rataFormatifSmt = calcRataFormatifSemester(student, semester);
                const sasVal = semester === 1 ? student.sas1 : student.sas2;
                const hadirPct = calcAttendanceSummary(student, semester).percentage;
                const naSmt1 = calcNilaiAkhirSemester(student, 1);
                const naSmt2 = calcNilaiAkhirSemester(student, 2);
                const annual = calcRataTahunan(student);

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
                      const ch = student.monthlyScores?.[month];
                      const rataLM = calcRataLM(ch);
                      const naBulan = calcNilaiAkhirBab(ch);
                      const isRataBelow = rataLM !== null && rataLM < kktp;
                      const isNaBulanBelow = naBulan !== null && naBulan < kktp;

                      return (
                        <React.Fragment key={`row-${student.no}-month-${month}`}>
                          {[0, 1, 2, 3, 4].map((pIdx) => {
                            const val = ch?.p[pIdx] ?? null;
                            const below = val !== null && val < kktp;
                            const target = `p${pIdx}` as 'p0' | 'p1' | 'p2' | 'p3' | 'p4';
                            return (
                              <td
                                key={`p-${month}-${pIdx}`}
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
                                  data-row={rowIdx}
                                  data-col={`m-${month}-p${pIdx}`}
                                  value={val === null ? '' : val}
                                  onChange={(e) =>
                                    handleScoreChange(student.no, month, target, e.target.value)
                                  }
                                  onKeyDown={handleInputKeyDown}
                                  title={
                                    val === null
                                      ? undefined
                                      : below
                                      ? `Kurang (< KKTP ${kktp})`
                                      : `Tuntas (>= KKTP ${kktp})`
                                  }
                                  aria-label={`Nilai ${student.name || `No ${student.no}`} Bulan ${month} P${pIdx + 1}`}
                                  className={`w-full h-[30px] text-center font-mono-num text-xs rounded-sm focus:outline-none focus:ring-2 focus:ring-sky-600/40 ${getScoreColorClass(
                                    val,
                                    kktp,
                                    'bg-transparent focus:bg-white'
                                  )}`}
                                />
                              </td>
                            );
                          })}

                          <td
                            className={`border-b border-r border-slate-200 px-1.5 text-center font-mono-num ${getScoreColorClass(
                              rataLM,
                              kktp,
                              'bg-slate-50/70 text-slate-600'
                            )}`}
                          >
                            {formatScore(rataLM)}
                            {isRataBelow && <span className="ml-0.5 text-[10px]">!</span>}
                          </td>

                          {(() => {
                            const fVal = ch?.formatif ?? null;
                            const fBelow = fVal !== null && fVal < kktp;
                            return (
                              <td
                                className={`border-b border-r border-slate-200 p-0.5 ${
                                  fVal === null
                                    ? 'bg-white group-hover:bg-sky-50/40'
                                    : fBelow
                                    ? 'bg-rose-50'
                                    : 'bg-blue-50/60'
                                }`}
                              >
                                <input
                                  type="number"
                                  min={0}
                                  max={100}
                                  step="any"
                                  data-row={rowIdx}
                                  data-col={`m-${month}-form`}
                                  value={fVal === null ? '' : fVal}
                                  onChange={(e) =>
                                    handleScoreChange(student.no, month, 'formatif', e.target.value)
                                  }
                                  onKeyDown={handleInputKeyDown}
                                  aria-label={`Nilai Formatif ${student.name || `No ${student.no}`} Bulan ${month}`}
                                  className={`w-full h-[30px] text-center font-mono-num text-xs rounded-sm focus:outline-none focus:ring-2 focus:ring-sky-600/40 ${getScoreColorClass(
                                    fVal,
                                    kktp,
                                    'bg-transparent focus:bg-white'
                                  )}`}
                                />
                              </td>
                            );
                          })()}

                          <td
                            className={`border-b border-r border-slate-300 px-1.5 text-center font-mono-num ${getScoreColorClass(
                              naBulan,
                              kktp,
                              'bg-teal-50/40 text-teal-950'
                            )}`}
                          >
                            {formatScore(naBulan)}
                            {isNaBulanBelow && <span className="ml-0.5 text-[10px]">!</span>}
                          </td>
                        </React.Fragment>
                      );
                    })}

                    {/* Evaluasi Akhir Semester: Rata Formatif (50%), SAS (30%), Hadir (20%) */}
                    <td
                      className={`border-b border-r border-slate-200 px-1.5 text-center font-mono-num ${getScoreColorClass(
                        rataFormatifSmt,
                        kktp,
                        'bg-indigo-50/40 text-slate-700'
                      )}`}
                    >
                      {formatScore(rataFormatifSmt)}
                    </td>

                    <td
                      className={`border-b border-r border-slate-200 p-0.5 ${
                        sasVal === null
                          ? 'bg-indigo-50/30'
                          : sasVal < kktp
                          ? 'bg-rose-50'
                          : 'bg-blue-50/70'
                      }`}
                    >
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step="any"
                        data-row={rowIdx}
                        data-col={`sas-${semester}`}
                        value={sasVal === null ? '' : sasVal}
                        onChange={(e) => handleSASChange(student.no, e.target.value)}
                        onKeyDown={handleInputKeyDown}
                        aria-label={`Nilai SAS Semester ${semester} ${student.name || `No ${student.no}`}`}
                        className={`w-full h-[30px] text-center font-mono-num text-xs rounded-sm focus:outline-none focus:ring-2 focus:ring-indigo-600/40 ${getScoreColorClass(
                          sasVal,
                          kktp,
                          'bg-transparent focus:bg-white'
                        )}`}
                      />
                    </td>

                    <td className="border-b border-r border-slate-300 px-1.5 text-center font-mono-num text-slate-700 bg-indigo-50/40">
                      {hadirPct !== null ? `${formatScore(hadirPct)}%` : '-'}
                    </td>

                    {/* Rekap Nilai Akhir */}
                    <td
                      className={`border-b border-r border-slate-200 px-2 text-center font-mono-num ${getScoreColorClass(
                        naSmt1,
                        kktp,
                        'bg-slate-50/80 text-slate-800'
                      )}`}
                    >
                      {formatScore(naSmt1)}
                      {naSmt1 !== null && naSmt1 < kktp && <span className="ml-0.5 text-[10px]">!</span>}
                    </td>
                    <td
                      className={`border-b border-r border-slate-200 px-2 text-center font-mono-num ${getScoreColorClass(
                        naSmt2,
                        kktp,
                        'bg-slate-50/80 text-slate-800'
                      )}`}
                    >
                      {formatScore(naSmt2)}
                      {naSmt2 !== null && naSmt2 < kktp && <span className="ml-0.5 text-[10px]">!</span>}
                    </td>
                    <td
                      className={`border-b border-slate-200 px-2 text-center font-mono-num font-bold ${getScoreColorClass(
                        annual,
                        kktp,
                        'bg-teal-50/70 text-teal-950'
                      )}`}
                    >
                      {formatScore(annual)}
                      {annual !== null && annual < kktp && <span className="ml-0.5 text-[10px]">!</span>}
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

                {visibleMonths.map((month) => {
                  const avg = classAverages.perMonth[month];
                  return (
                    <React.Fragment key={`avg-${month}`}>
                      {avg.p.map((val, idx) => (
                        <td
                          key={`avg-p-${month}-${idx}`}
                          className="sticky bottom-0 z-20 bg-sky-950 border-t border-r border-sky-800 text-center font-mono-num px-1"
                        >
                          {formatScore(val)}
                        </td>
                      ))}
                      <td className="sticky bottom-0 z-20 bg-sky-900 border-t border-r border-sky-800 text-center font-mono-num px-1.5">
                        {formatScore(avg.rataLM)}
                      </td>
                      <td className="sticky bottom-0 z-20 bg-sky-950 border-t border-r border-sky-800 text-center font-mono-num px-1.5">
                        {formatScore(avg.formatif)}
                      </td>
                      <td className="sticky bottom-0 z-20 bg-teal-900 border-t border-r border-teal-800 text-center font-mono-num px-1.5">
                        {formatScore(avg.naBulan)}
                      </td>
                    </React.Fragment>
                  );
                })}

                <td className="sticky bottom-0 z-20 bg-indigo-950 border-t border-r border-indigo-800 text-center font-mono-num px-1.5">
                  {formatScore(classAverages.rataFormatifSmt)}
                </td>
                <td className="sticky bottom-0 z-20 bg-indigo-900 border-t border-r border-indigo-800 text-center font-mono-num px-1.5">
                  {formatScore(classAverages.sas)}
                </td>
                <td className="sticky bottom-0 z-20 bg-indigo-950 border-t border-r border-indigo-800 text-center font-mono-num px-1.5">
                  {classAverages.hadirPct !== null ? `${formatScore(classAverages.hadirPct)}%` : '-'}
                </td>

                <td className="sticky bottom-0 z-20 bg-teal-900 border-t border-r border-teal-800 text-center font-mono-num px-2">
                  {formatScore(classAverages.naSmt1)}
                </td>
                <td className="sticky bottom-0 z-20 bg-teal-900 border-t border-r border-teal-800 text-center font-mono-num px-2">
                  {formatScore(classAverages.naSmt2)}
                </td>
                <td className="sticky bottom-0 z-20 bg-teal-800 border-t border-teal-700 text-center font-mono-num px-2">
                  {formatScore(classAverages.annual)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
