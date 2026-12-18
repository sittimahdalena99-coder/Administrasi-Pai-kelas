export type KelasLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type RombelLetter = 'A' | 'B' | 'C' | 'D';
export type RombelKey = `${KelasLevel}${RombelLetter}`;
export type SemesterNumber = 1 | 2;
export type Gender = '' | 'L' | 'P';
export type AttendanceCode = '' | 'H' | 'S' | 'I' | 'A';
export type AppTab =
  | 'nilai'
  | 'hadir'
  | 'hafalan'
  | 'shalat'
  | 'keaktifan'
  | 'materi'
  | 'soal'
  | 'tp'
  | 'drive';

export type SoalDifficulty = 'Mudah' | 'Sedang' | 'Sukar';

export interface BankSoalItem {
  id: string;
  bab: number;
  kodeTp: string;
  difficulty: SoalDifficulty;
  question: string;
  options: string[];
  /** 0=A, 1=B, 2=C, 3=D */
  correctIndex: number;
  explanation: string;
}

export interface ExamPackage {
  kelas: KelasLevel;
  semester: SemesterNumber;
  mode?: 'sas' | 'formatif';
  bab?: number;
  title: string;
  timeAllocation: string;
  instructions: string;
  items: BankSoalItem[];
  updatedAt: string;
}

export type MeetingNumber = 1 | 2 | 3;

export type LkpdQuestionType = 'isian' | 'pilihan_ganda' | 'praktik' | 'refleksi';

export interface LkpdTaskItem {
  id: string;
  type: LkpdQuestionType;
  prompt: string;
  options?: string[];
  answerKey: string;
}

export interface MeetingLkpd {
  title: string;
  linkedTpCodes: string[];
  alokasiWaktu: string;
  petunjuk: string;
  tujuanKegiatan: string;
  tasks: LkpdTaskItem[];
  rubrikSingkat: string;
}

export interface MeetingPlan {
  pertemuan: MeetingNumber;
  tanggal: string;
  judulPertemuan: string;
  ringkasanMateri: string;
  poinPenting: string[];
  ayatAtauDalil: string;
  lkpd: MeetingLkpd;
}

export interface ChapterLearningKit {
  meetings: [MeetingPlan, MeetingPlan, MeetingPlan];
  updatedAt: string;
}
export type KeaktifanLevel =
  | ''
  | 'Menulis Lengkap'
  | 'Kurang Lengkap'
  | 'Tidak Menulis';

export interface KeaktifanRecord {
  /** Predikat keaktifan siswa */
  level: KeaktifanLevel;
  /** Tanggal catatan keaktifan */
  date: string;
  /** Catatan deskriptif keaktifan siswa */
  note: string;
}

export interface SchoolSettings {
  schoolName: string;
  teacherName: string;
  nip: string;
  subjectName: string;
  academicYear: string;
  kktp: number;
  schoolLogo: string;
  teacherPhoto: string;
}

export interface ChapterScores {
  /** 5 pertemuan Lingkup Materi (P1 - P5), bernilai 0-100 atau null jika kosong */
  p: [number | null, number | null, number | null, number | null, number | null];
  /** Nilai Formatif Bab, bernilai 0-100 atau null jika kosong */
  formatif: number | null;
}

export interface BabMeta {
  month: string;
  dates: [string, string, string, string, string];
}

export type AttendanceRow = [
  AttendanceCode,
  AttendanceCode,
  AttendanceCode,
  AttendanceCode,
  AttendanceCode,
];

export interface MonthMeta {
  dates: [string, string, string, string, string];
}

export interface StudentRecord {
  no: number; // 1..30
  name: string;
  gender: Gender;
  /** Key: Bab 1..10 (legacy / fallback) */
  scores: Record<number, ChapterScores>;
  /** Key: Nama bulan (Juli..Desember, Januari..Juni) -> P1..P5 & Formatif */
  monthlyScores: Record<string, ChapterScores>;
  /** Sumatif Akhir Semester 1 & 2 (0-100 atau null) */
  sas1: number | null;
  sas2: number | null;
  /** Key: Bab 1..10 -> 5 pertemuan P1..P5 (legacy / fallback) */
  attendance: Record<number, AttendanceRow>;
  /** Key: Nama bulan (Juli..Desember, Januari..Juni) -> 5 pertemuan P1..P5 */
  monthlyAttendance: Record<string, AttendanceRow>;
  /** Hafalan Surah Pendek per semester: key = nama surah -> nilai 0-100 */
  hafalan: Record<SemesterNumber, Record<string, number | null>>;
  hafalanNotes: Record<SemesterNumber, string>;
  /** Praktik Shalat per semester: 5 aspek penilaian 0-100 */
  shalat: Record<SemesterNumber, [number | null, number | null, number | null, number | null, number | null]>;
  shalatNotes: Record<SemesterNumber, string>;
  /** Catatan keaktifan siswa per semester (khususnya Kelas 1) */
  keaktifan: Record<SemesterNumber, KeaktifanRecord>;
}

export interface TujuanPembelajaran {
  id: string;
  kelas: KelasLevel;
  rombel: 'Semua' | RombelLetter;
  semester: SemesterNumber;
  bab: number;
  lingkupMateri: string;
  kodeTp: string;
  deskripsi: string;
}

export interface AppState {
  version: number;
  settings: SchoolSettings;
  rombels: Record<RombelKey, StudentRecord[]>;
  babMeta: Record<RombelKey, Record<number, BabMeta>>;
  /** Key: `${kelas}${rombel}` -> Nama bulan -> 5 tanggal pertemuan */
  monthMeta: Record<RombelKey, Record<string, MonthMeta>>;
  customSurahs: Record<KelasLevel, Record<SemesterNumber, string[]>>;
  tpList: TujuanPembelajaran[];
  /** Key: `${kelas}-${bab}`, menyimpan materi ringkasan 3 pertemuan & LKPD per bab */
  learningKits: Record<string, ChapterLearningKit>;
  /** Key: `${kelas}-${semester}`, menyimpan Bank Soal Pilihan Ganda Sumatif Akhir */
  bankSoal: Record<string, ExamPackage>;
  /** Key: `${kelas}-${bab}`, menyimpan Bank Soal Pilihan Ganda Formatif Akhir Bab */
  formatifSoal: Record<string, ExamPackage>;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  text: string;
}
