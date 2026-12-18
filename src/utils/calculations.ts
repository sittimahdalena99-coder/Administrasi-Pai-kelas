import { SEMESTER_BABS, SEMESTER_MONTHS } from '../data/kurikulumMerdekaTP';
import { ChapterScores, SemesterNumber, StudentRecord } from '../types/pai';

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function formatScore(value: number | null): string {
  if (value === null || Number.isNaN(value)) return '-';
  const rounded = round1(value);
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function calcRataLM(chapter: ChapterScores | undefined): number | null {
  if (!chapter) return null;
  const filled = chapter.p.filter((v): v is number => typeof v === 'number' && !Number.isNaN(v));
  if (filled.length === 0) return null;
  const sum = filled.reduce((acc, n) => acc + n, 0);
  return round1(sum / filled.length);
}

export function calcNilaiAkhirBab(chapter: ChapterScores | undefined): number | null {
  if (!chapter) return null;
  const rataLM = calcRataLM(chapter);
  const formatif = typeof chapter.formatif === 'number' && !Number.isNaN(chapter.formatif) ? chapter.formatif : null;

  if (rataLM !== null && formatif !== null) {
    return round1((rataLM + formatif) / 2);
  }
  if (rataLM !== null) return rataLM;
  if (formatif !== null) return round1(formatif);
  return null;
}

/**
 * Rata-rata nilai Formatif/Bulan semester (6 bulan: Juli-Desember untuk Smt 1, Januari-Juni untuk Smt 2)
 */
export function calcRataFormatifSemester(student: StudentRecord, semester: SemesterNumber): number | null {
  const months = SEMESTER_MONTHS[semester];
  const values: number[] = [];
  if (student.monthlyScores) {
    for (const month of months) {
      const na = calcNilaiAkhirBab(student.monthlyScores[month]);
      if (na !== null) values.push(na);
    }
  } else {
    const babs = SEMESTER_BABS[semester];
    for (const bab of babs) {
      const na = calcNilaiAkhirBab(student.scores[bab]);
      if (na !== null) values.push(na);
    }
  }
  if (values.length === 0) return null;
  const sum = values.reduce((acc, n) => acc + n, 0);
  return round1(sum / values.length);
}

export interface MonthlyScoreBarStats {
  month: string;
  avgScore: number | null;
  filledMeetings: number;
  tuntasCount: number;
  kurangCount: number;
}

export function calcMonthlyScoreBarStats(
  students: StudentRecord[],
  month: string,
  kktp: number
): MonthlyScoreBarStats {
  const studentAvgs: Array<number | null> = [];
  let tuntasCount = 0;
  let kurangCount = 0;
  let filledMeetings = 0;

  for (let pIdx = 0; pIdx < 5; pIdx++) {
    if (students.some((s) => typeof s.monthlyScores?.[month]?.p?.[pIdx] === 'number')) {
      filledMeetings++;
    }
  }

  for (const s of students) {
    const na = calcNilaiAkhirBab(s.monthlyScores?.[month]);
    studentAvgs.push(na);
    if (na !== null) {
      if (na < kktp) kurangCount++;
      else tuntasCount++;
    }
  }

  return {
    month,
    avgScore: averageNumbers(studentAvgs),
    filledMeetings,
    tuntasCount,
    kurangCount,
  };
}

export interface AttendanceSummary {
  H: number;
  S: number;
  I: number;
  A: number;
  total: number;
  percentage: number | null;
}

export function calcAttendanceSummary(student: StudentRecord, semester: SemesterNumber): AttendanceSummary {
  const months = SEMESTER_MONTHS[semester];
  let H = 0;
  let S = 0;
  let I = 0;
  let A = 0;

  if (student.monthlyAttendance) {
    for (const month of months) {
      const row = student.monthlyAttendance[month];
      if (!row) continue;
      for (const code of row) {
        if (code === 'H') H++;
        else if (code === 'S') S++;
        else if (code === 'I') I++;
        else if (code === 'A') A++;
      }
    }
  } else {
    const babs = SEMESTER_BABS[semester];
    for (const bab of babs) {
      const row = student.attendance[bab];
      if (!row) continue;
      for (const code of row) {
        if (code === 'H') H++;
        else if (code === 'S') S++;
        else if (code === 'I') I++;
        else if (code === 'A') A++;
      }
    }
  }

  const total = H + S + I + A;
  const percentage = total > 0 ? round1((H / total) * 100) : null;
  return { H, S, I, A, total, percentage };
}

export interface MonthlyAttendanceBarStats extends AttendanceSummary {
  month: string;
  filledMeetings: number;
}

export function calcMonthlyAttendanceBarStats(
  students: StudentRecord[],
  month: string
): MonthlyAttendanceBarStats {
  let H = 0;
  let S = 0;
  let I = 0;
  let A = 0;
  let filledMeetings = 0;

  for (let pIdx = 0; pIdx < 5; pIdx++) {
    let hasEntry = false;
    for (const s of students) {
      const code = s.monthlyAttendance?.[month]?.[pIdx] || '';
      if (code !== '') hasEntry = true;
      if (code === 'H') H++;
      else if (code === 'S') S++;
      else if (code === 'I') I++;
      else if (code === 'A') A++;
    }
    if (hasEntry) filledMeetings++;
  }

  const total = H + S + I + A;
  const percentage = total > 0 ? round1((H / total) * 100) : null;
  return { month, H, S, I, A, total, percentage, filledMeetings };
}

/**
 * Nilai Akhir Semester = (50% x Rata-rata Formatif/Bab) + (30% x SAS) + (20% x Persentase Kehadiran)
 */
export function calcNilaiAkhirSemester(student: StudentRecord, semester: SemesterNumber): number | null {
  const rataFormatif = calcRataFormatifSemester(student, semester);
  const sas = semester === 1 ? student.sas1 : student.sas2;
  const attPct = calcAttendanceSummary(student, semester).percentage;

  if (rataFormatif === null && sas === null) {
    return null;
  }

  const fVal = rataFormatif ?? 0;
  const sasVal = sas ?? 0;
  const hadirVal = attPct ?? 0;

  return round1(fVal * 0.5 + sasVal * 0.3 + hadirVal * 0.2);
}

export function calcRataTahunan(student: StudentRecord): number | null {
  const s1 = calcNilaiAkhirSemester(student, 1);
  const s2 = calcNilaiAkhirSemester(student, 2);
  if (s1 !== null && s2 !== null) return round1((s1 + s2) / 2);
  if (s1 !== null) return s1;
  if (s2 !== null) return s2;
  return null;
}

export function calcHafalanAverage(
  student: StudentRecord,
  semester: SemesterNumber,
  surahs: string[]
): number | null {
  const map = student.hafalan?.[semester] || {};
  const vals = surahs
    .map((s) => map[s])
    .filter((v): v is number => typeof v === 'number' && !Number.isNaN(v));
  if (vals.length === 0) return null;
  return round1(vals.reduce((a, b) => a + b, 0) / vals.length);
}

export function calcShalatAverage(student: StudentRecord, semester: SemesterNumber): number | null {
  const arr = student.shalat?.[semester];
  if (!arr) return null;
  const vals = arr.filter((v): v is number => typeof v === 'number' && !Number.isNaN(v));
  if (vals.length === 0) return null;
  return round1(vals.reduce((a, b) => a + b, 0) / vals.length);
}

export function averageNumbers(nums: Array<number | null>): number | null {
  const valid = nums.filter((v): v is number => typeof v === 'number' && !Number.isNaN(v));
  if (valid.length === 0) return null;
  return round1(valid.reduce((a, b) => a + b, 0) / valid.length);
}

export function parseScoreInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const num = Number(trimmed);
  if (Number.isNaN(num)) return null;
  if (num < 0) return 0;
  if (num > 100) return 100;
  return Math.round(num * 10) / 10;
}
