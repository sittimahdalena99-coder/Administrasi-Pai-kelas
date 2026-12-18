import * as XLSX from 'xlsx';
import {
  ALL_ROMBEL_KEYS,
  buildInitialTPList,
  DEFAULT_BAB_MONTH,
  DEFAULT_SURAHS_BY_KELAS,
  KELAS_LIST,
  SEMESTER_MONTHS,
} from '../data/kurikulumMerdekaTP';
import { DEFAULT_STUDENTS_BY_ROMBEL } from '../data/defaultStudents';
import {
  AppState,
  AttendanceCode,
  AttendanceRow,
  BabMeta,
  BankSoalItem,
  ChapterLearningKit,
  ChapterScores,
  ExamPackage,
  Gender,
  KeaktifanLevel,
  KeaktifanRecord,
  KelasLevel,
  LkpdQuestionType,
  LkpdTaskItem,
  MeetingNumber,
  MeetingPlan,
  MonthMeta,
  RombelKey,
  SchoolSettings,
  SemesterNumber,
  SoalDifficulty,
  StudentRecord,
  TujuanPembelajaran,
} from '../types/pai';

const ALL_MONTH_NAMES: string[] = [...SEMESTER_MONTHS[1], ...SEMESTER_MONTHS[2]];

export const STORAGE_KEY = 'pai_sd_kurikulum_merdeka_v1';
export const CURRENT_VERSION = 3;

export const DEFAULT_SETTINGS: SchoolSettings = {
  schoolName: '',
  teacherName: '',
  nip: '',
  subjectName: 'Pendidikan Agama Islam & Budi Pekerti',
  academicYear: '2026/2027',
  kktp: 70,
  schoolLogo: '',
  teacherPhoto: '',
};

export function createEmptyChapterScores(): ChapterScores {
  return {
    p: [null, null, null, null, null],
    formatif: null,
  };
}

export function createEmptyAttendanceRow(): [
  AttendanceCode,
  AttendanceCode,
  AttendanceCode,
  AttendanceCode,
  AttendanceCode,
] {
  return ['', '', '', '', ''];
}

export function createDefaultBabMeta(): Record<number, BabMeta> {
  const map: Record<number, BabMeta> = {};
  for (let bab = 1; bab <= 10; bab++) {
    map[bab] = {
      month: DEFAULT_BAB_MONTH[bab] || (bab <= 5 ? 'Juli' : 'Januari'),
      dates: ['', '', '', '', ''],
    };
  }
  return map;
}

export function createDefaultMonthMeta(): Record<string, MonthMeta> {
  const map: Record<string, MonthMeta> = {};
  for (const month of ALL_MONTH_NAMES) {
    map[month] = {
      dates: ['', '', '', '', ''],
    };
  }
  return map;
}

export function createEmptyMonthlyAttendance(): Record<string, AttendanceRow> {
  const map: Record<string, AttendanceRow> = {};
  for (const month of ALL_MONTH_NAMES) {
    map[month] = createEmptyAttendanceRow();
  }
  return map;
}

export function createEmptyMonthlyScores(): Record<string, ChapterScores> {
  const map: Record<string, ChapterScores> = {};
  for (const month of ALL_MONTH_NAMES) {
    map[month] = createEmptyChapterScores();
  }
  return map;
}

export function createDefaultCustomSurahs(): Record<KelasLevel, Record<SemesterNumber, string[]>> {
  const out = {} as Record<KelasLevel, Record<SemesterNumber, string[]>>;
  for (const k of KELAS_LIST) {
    out[k] = {
      1: [...DEFAULT_SURAHS_BY_KELAS[k][1]],
      2: [...DEFAULT_SURAHS_BY_KELAS[k][2]],
    };
  }
  return out;
}

export function createEmptyKeaktifanRecord(): KeaktifanRecord {
  return {
    level: '',
    date: '',
    note: '',
  };
}

export function createEmptyStudent(no: number): StudentRecord {
  const scores: Record<number, ChapterScores> = {};
  const attendance: Record<number, AttendanceRow> = {};
  for (let bab = 1; bab <= 10; bab++) {
    scores[bab] = createEmptyChapterScores();
    attendance[bab] = createEmptyAttendanceRow();
  }
  return {
    no,
    name: '',
    gender: '',
    scores,
    monthlyScores: createEmptyMonthlyScores(),
    sas1: null,
    sas2: null,
    attendance,
    monthlyAttendance: createEmptyMonthlyAttendance(),
    hafalan: { 1: {}, 2: {} },
    hafalanNotes: { 1: '', 2: '' },
    shalat: {
      1: [null, null, null, null, null],
      2: [null, null, null, null, null],
    },
    shalatNotes: { 1: '', 2: '' },
    keaktifan: {
      1: createEmptyKeaktifanRecord(),
      2: createEmptyKeaktifanRecord(),
    },
  };
}

export function createEmptyRombelStudents(defaultNames?: string[]): StudentRecord[] {
  return Array.from({ length: 30 }, (_, idx) => {
    const student = createEmptyStudent(idx + 1);
    if (defaultNames && defaultNames[idx]) {
      student.name = defaultNames[idx];
    }
    return student;
  });
}

export function createInitialAppState(): AppState {
  const rombels = {} as Record<RombelKey, StudentRecord[]>;
  const babMeta = {} as Record<RombelKey, Record<number, BabMeta>>;
  const monthMeta = {} as Record<RombelKey, Record<string, MonthMeta>>;
  for (const key of ALL_ROMBEL_KEYS) {
    rombels[key] = createEmptyRombelStudents(DEFAULT_STUDENTS_BY_ROMBEL[key]);
    babMeta[key] = createDefaultBabMeta();
    monthMeta[key] = createDefaultMonthMeta();
  }
  return {
    version: CURRENT_VERSION,
    settings: { ...DEFAULT_SETTINGS },
    rombels,
    babMeta,
    monthMeta,
    customSurahs: createDefaultCustomSurahs(),
    tpList: buildInitialTPList(),
    learningKits: {},
    bankSoal: {},
    formatifSoal: {},
  };
}

function clampScore(val: unknown): number | null {
  return typeof val === 'number' && !Number.isNaN(val)
    ? Math.max(0, Math.min(100, val))
    : null;
}

function sanitizeStudent(raw: Partial<StudentRecord> | undefined, no: number): StudentRecord {
  const base = createEmptyStudent(no);
  if (!raw || typeof raw !== 'object') return base;

  base.name = typeof raw.name === 'string' ? raw.name : '';
  base.gender = raw.gender === 'L' || raw.gender === 'P' ? raw.gender : '';
  base.sas1 = clampScore(raw.sas1);
  base.sas2 = clampScore(raw.sas2);

  if (raw.scores && typeof raw.scores === 'object') {
    for (let bab = 1; bab <= 10; bab++) {
      const ch = raw.scores[bab];
      if (ch && typeof ch === 'object') {
        const pArr = Array.isArray(ch.p) ? ch.p : [];
        base.scores[bab] = {
          p: [0, 1, 2, 3, 4].map((i) => clampScore(pArr[i])) as ChapterScores['p'],
          formatif: clampScore(ch.formatif),
        };
      }
    }
  }

  if (raw.monthlyScores && typeof raw.monthlyScores === 'object') {
    for (const month of ALL_MONTH_NAMES) {
      const ch = raw.monthlyScores[month];
      if (ch && typeof ch === 'object') {
        const pArr = Array.isArray(ch.p) ? ch.p : [];
        base.monthlyScores[month] = {
          p: [0, 1, 2, 3, 4].map((i) => clampScore(pArr[i])) as ChapterScores['p'],
          formatif: clampScore(ch.formatif),
        };
      }
    }
  } else {
    // Migrate legacy bab-based scores to 12-month scores
    for (let bab = 1; bab <= 10; bab++) {
      const targetMonth = DEFAULT_BAB_MONTH[bab];
      const legacyCh = base.scores[bab];
      if (targetMonth && legacyCh) {
        base.monthlyScores[targetMonth] = {
          p: [...legacyCh.p] as ChapterScores['p'],
          formatif: legacyCh.formatif,
        };
      }
    }
  }

  if (raw.attendance && typeof raw.attendance === 'object') {
    for (let bab = 1; bab <= 10; bab++) {
      const row = raw.attendance[bab];
      if (Array.isArray(row)) {
        base.attendance[bab] = [0, 1, 2, 3, 4].map((i) => {
          const code = row[i];
          return code === 'H' || code === 'S' || code === 'I' || code === 'A' ? code : '';
        }) as AttendanceRow;
      }
    }
  }

  if (raw.monthlyAttendance && typeof raw.monthlyAttendance === 'object') {
    for (const month of ALL_MONTH_NAMES) {
      const row = raw.monthlyAttendance[month];
      if (Array.isArray(row)) {
        base.monthlyAttendance[month] = [0, 1, 2, 3, 4].map((i) => {
          const code = row[i];
          return code === 'H' || code === 'S' || code === 'I' || code === 'A' ? code : '';
        }) as AttendanceRow;
      }
    }
  } else {
    // Migrate legacy bab-based attendance to 12-month attendance
    for (let bab = 1; bab <= 10; bab++) {
      const targetMonth = DEFAULT_BAB_MONTH[bab];
      const legacyRow = base.attendance[bab];
      if (targetMonth && legacyRow) {
        base.monthlyAttendance[targetMonth] = [...legacyRow] as AttendanceRow;
      }
    }
  }

  if (raw.hafalan && typeof raw.hafalan === 'object') {
    for (const sem of [1, 2] as const) {
      const semMap = raw.hafalan[sem];
      if (semMap && typeof semMap === 'object') {
        for (const [surah, val] of Object.entries(semMap)) {
          base.hafalan[sem][surah] = clampScore(val);
        }
      }
    }
  }

  if (raw.hafalanNotes && typeof raw.hafalanNotes === 'object') {
    base.hafalanNotes[1] = typeof raw.hafalanNotes[1] === 'string' ? raw.hafalanNotes[1] : '';
    base.hafalanNotes[2] = typeof raw.hafalanNotes[2] === 'string' ? raw.hafalanNotes[2] : '';
  }

  if (raw.shalat && typeof raw.shalat === 'object') {
    for (const sem of [1, 2] as const) {
      const arr = raw.shalat[sem];
      if (Array.isArray(arr)) {
        base.shalat[sem] = [0, 1, 2, 3, 4].map((i) => clampScore(arr[i])) as [
          number | null,
          number | null,
          number | null,
          number | null,
          number | null,
        ];
      }
    }
  }

  if (raw.shalatNotes && typeof raw.shalatNotes === 'object') {
    base.shalatNotes[1] = typeof raw.shalatNotes[1] === 'string' ? raw.shalatNotes[1] : '';
    base.shalatNotes[2] = typeof raw.shalatNotes[2] === 'string' ? raw.shalatNotes[2] : '';
  }

  if (raw.keaktifan && typeof raw.keaktifan === 'object') {
    const validLevels: KeaktifanLevel[] = [
      '',
      'Menulis Lengkap',
      'Kurang Lengkap',
      'Tidak Menulis',
    ];
    for (const sem of [1, 2] as const) {
      const kRec = raw.keaktifan[sem];
      if (kRec && typeof kRec === 'object') {
        base.keaktifan[sem] = {
          level: validLevels.includes(kRec.level as KeaktifanLevel) ? (kRec.level as KeaktifanLevel) : '',
          date: typeof kRec.date === 'string' ? kRec.date : '',
          note: typeof kRec.note === 'string' ? kRec.note : '',
        };
      }
    }
  }

  return base;
}

export function normalizeAppState(raw: unknown): AppState {
  const initial = createInitialAppState();
  if (!raw || typeof raw !== 'object') return initial;

  const data = raw as Partial<AppState>;
  if (data.settings && typeof data.settings === 'object') {
    initial.settings = {
      schoolName: typeof data.settings.schoolName === 'string' ? data.settings.schoolName : '',
      teacherName: typeof data.settings.teacherName === 'string' ? data.settings.teacherName : '',
      nip: typeof data.settings.nip === 'string' ? data.settings.nip : '',
      subjectName:
        typeof data.settings.subjectName === 'string' && data.settings.subjectName.trim() !== ''
          ? data.settings.subjectName
          : 'Pendidikan Agama Islam & Budi Pekerti',
      academicYear:
        typeof data.settings.academicYear === 'string' && data.settings.academicYear.trim() !== ''
          ? data.settings.academicYear
          : '2026/2027',
      kktp:
        typeof data.settings.kktp === 'number' && !Number.isNaN(data.settings.kktp)
          ? Math.max(0, Math.min(100, data.settings.kktp))
          : 70,
      schoolLogo: typeof data.settings.schoolLogo === 'string' ? data.settings.schoolLogo : '',
      teacherPhoto: typeof data.settings.teacherPhoto === 'string' ? data.settings.teacherPhoto : '',
    };
  }

  const isPreRosterVersion = typeof data.version !== 'number' || data.version < 3;

  if (data.rombels && typeof data.rombels === 'object') {
    for (const key of ALL_ROMBEL_KEYS) {
      const rawList = data.rombels[key];
      if (Array.isArray(rawList)) {
        const sanitized = Array.from({ length: 30 }, (_, idx) =>
          sanitizeStudent(rawList[idx], idx + 1)
        );
        const defaultNames = DEFAULT_STUDENTS_BY_ROMBEL[key];
        if (
          isPreRosterVersion &&
          defaultNames &&
          sanitized.every((s) => s.name.trim() === '')
        ) {
          defaultNames.forEach((name, idx) => {
            if (idx < 30) {
              sanitized[idx].name = name;
            }
          });
        }
        initial.rombels[key] = sanitized;
      }
    }
  }

  if (data.babMeta && typeof data.babMeta === 'object') {
    for (const key of ALL_ROMBEL_KEYS) {
      const rawMeta = data.babMeta[key];
      if (rawMeta && typeof rawMeta === 'object') {
        for (let bab = 1; bab <= 10; bab++) {
          const item = rawMeta[bab];
          if (item && typeof item === 'object') {
            initial.babMeta[key][bab] = {
              month:
                typeof item.month === 'string' && item.month.trim() !== ''
                  ? item.month
                  : DEFAULT_BAB_MONTH[bab],
              dates: Array.isArray(item.dates)
                ? ([0, 1, 2, 3, 4].map((i) =>
                    typeof item.dates[i] === 'string' ? item.dates[i] : ''
                  ) as [string, string, string, string, string])
                : ['', '', '', '', ''],
            };
          }
        }
      }
    }
  }

  if (data.monthMeta && typeof data.monthMeta === 'object') {
    for (const key of ALL_ROMBEL_KEYS) {
      const rawMonthMeta = data.monthMeta[key];
      if (rawMonthMeta && typeof rawMonthMeta === 'object') {
        for (const month of ALL_MONTH_NAMES) {
          const mItem = rawMonthMeta[month];
          if (mItem && typeof mItem === 'object' && Array.isArray(mItem.dates)) {
            initial.monthMeta[key][month] = {
              dates: [0, 1, 2, 3, 4].map((i) =>
                typeof mItem.dates[i] === 'string' ? mItem.dates[i] : ''
              ) as [string, string, string, string, string],
            };
          }
        }
      }
    }
  } else {
    // Migrate dates from babMeta to monthMeta for existing saved data
    for (const key of ALL_ROMBEL_KEYS) {
      for (let bab = 1; bab <= 10; bab++) {
        const bMeta = initial.babMeta[key][bab];
        if (bMeta && ALL_MONTH_NAMES.includes(bMeta.month)) {
          const hasAnyDate = bMeta.dates.some((d) => d !== '');
          if (hasAnyDate && initial.monthMeta[key][bMeta.month].dates.every((d) => d === '')) {
            initial.monthMeta[key][bMeta.month] = {
              dates: [...bMeta.dates] as [string, string, string, string, string],
            };
          }
        }
      }
    }
  }

  if (data.customSurahs && typeof data.customSurahs === 'object') {
    for (const k of KELAS_LIST) {
      const kSurahs = data.customSurahs[k];
      if (kSurahs && typeof kSurahs === 'object') {
        for (const sem of [1, 2] as const) {
          if (Array.isArray(kSurahs[sem]) && kSurahs[sem].length > 0) {
            initial.customSurahs[k][sem] = kSurahs[sem].filter(
              (s): s is string => typeof s === 'string' && s.trim() !== ''
            );
          }
        }
      }
    }
  }

  if (Array.isArray(data.tpList) && data.tpList.length > 0) {
    const validTPs: TujuanPembelajaran[] = [];
    for (const item of data.tpList) {
      if (
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.kelas === 'number' &&
        item.kelas >= 1 &&
        item.kelas <= 6 &&
        (item.semester === 1 || item.semester === 2) &&
        typeof item.bab === 'number' &&
        typeof item.kodeTp === 'string' &&
        typeof item.deskripsi === 'string'
      ) {
        validTPs.push({
          id: item.id,
          kelas: item.kelas,
          rombel:
            item.rombel === 'A' ||
            item.rombel === 'B' ||
            item.rombel === 'C' ||
            item.rombel === 'D'
              ? item.rombel
              : 'Semua',
          semester: item.semester,
          bab: item.bab,
          lingkupMateri: typeof item.lingkupMateri === 'string' ? item.lingkupMateri : '',
          kodeTp: item.kodeTp,
          deskripsi: item.deskripsi,
        });
      }
    }
    if (validTPs.length > 0) {
      initial.tpList = validTPs;
    }
  }

  if (data.learningKits && typeof data.learningKits === 'object') {
    const validTypes: LkpdQuestionType[] = ['isian', 'pilihan_ganda', 'praktik', 'refleksi'];
    const sanitizedKits: Record<string, ChapterLearningKit> = {};
    for (const [kitKey, rawKit] of Object.entries(data.learningKits)) {
      if (!/^[1-6]-(10|[1-9])$/.test(kitKey)) continue;
      if (!rawKit || typeof rawKit !== 'object' || !Array.isArray(rawKit.meetings)) continue;
      const sanitizedMeetings = ([1, 2, 3] as MeetingNumber[]).map((mNum, idx) => {
        const rm = (rawKit.meetings[idx] || {}) as Partial<MeetingPlan>;
        const rawLkpd = (rm.lkpd || {}) as Partial<MeetingPlan['lkpd']>;
        const rawTasks = Array.isArray(rawLkpd.tasks) ? rawLkpd.tasks : [];
        const tasks: LkpdTaskItem[] = rawTasks
          .filter((t): t is LkpdTaskItem => Boolean(t && typeof t === 'object'))
          .map((t, tIdx) => ({
            id: typeof t.id === 'string' && t.id ? t.id : `t-${mNum}-${tIdx + 1}`,
            type: validTypes.includes(t.type) ? t.type : 'isian',
            prompt: typeof t.prompt === 'string' ? t.prompt : '',
            options: Array.isArray(t.options)
              ? t.options.filter((o): o is string => typeof o === 'string')
              : undefined,
            answerKey: typeof t.answerKey === 'string' ? t.answerKey : '',
          }));
        return {
          pertemuan: mNum,
          tanggal: typeof rm.tanggal === 'string' ? rm.tanggal : '',
          judulPertemuan: typeof rm.judulPertemuan === 'string' ? rm.judulPertemuan : `Pertemuan ${mNum}`,
          ringkasanMateri: typeof rm.ringkasanMateri === 'string' ? rm.ringkasanMateri : '',
          poinPenting: Array.isArray(rm.poinPenting)
            ? rm.poinPenting.filter((p): p is string => typeof p === 'string')
            : [],
          ayatAtauDalil: typeof rm.ayatAtauDalil === 'string' ? rm.ayatAtauDalil : '',
          lkpd: {
            title: typeof rawLkpd.title === 'string' ? rawLkpd.title : `LKPD Pertemuan ${mNum}`,
            linkedTpCodes: Array.isArray(rawLkpd.linkedTpCodes)
              ? rawLkpd.linkedTpCodes.filter((c): c is string => typeof c === 'string')
              : [],
            alokasiWaktu: typeof rawLkpd.alokasiWaktu === 'string' ? rawLkpd.alokasiWaktu : '3 x 35 menit',
            petunjuk: typeof rawLkpd.petunjuk === 'string' ? rawLkpd.petunjuk : '',
            tujuanKegiatan: typeof rawLkpd.tujuanKegiatan === 'string' ? rawLkpd.tujuanKegiatan : '',
            tasks,
            rubrikSingkat: typeof rawLkpd.rubrikSingkat === 'string' ? rawLkpd.rubrikSingkat : '',
          },
        };
      }) as [MeetingPlan, MeetingPlan, MeetingPlan];

      sanitizedKits[kitKey] = {
        meetings: sanitizedMeetings,
        updatedAt: typeof rawKit.updatedAt === 'string' ? rawKit.updatedAt : '',
      };
    }
    initial.learningKits = sanitizedKits;
  }

  if (data.bankSoal && typeof data.bankSoal === 'object') {
    const validDiff: SoalDifficulty[] = ['Mudah', 'Sedang', 'Sukar'];
    const sanitizedBank: Record<string, ExamPackage> = {};
    for (const [key, rawPkg] of Object.entries(data.bankSoal)) {
      if (!/^[1-6]-[12]$/.test(key)) continue;
      if (!rawPkg || typeof rawPkg !== 'object' || !Array.isArray(rawPkg.items)) continue;
      const kelasNum = Number(key.split('-')[0]) as KelasLevel;
      const semNum = Number(key.split('-')[1]) as SemesterNumber;
      const items: BankSoalItem[] = rawPkg.items
        .filter((item): item is BankSoalItem => Boolean(item && typeof item === 'object'))
        .map((item, idx) => {
          const opts = Array.isArray(item.options)
            ? item.options.filter((o): o is string => typeof o === 'string')
            : ['A', 'B', 'C'];
          const safeOpts = opts.length >= 2 ? opts : ['Opsi A', 'Opsi B', 'Opsi C'];
          const cIdx =
            typeof item.correctIndex === 'number' &&
            item.correctIndex >= 0 &&
            item.correctIndex < safeOpts.length
              ? item.correctIndex
              : 0;
          return {
            id: typeof item.id === 'string' && item.id ? item.id : `soal-${key}-${idx + 1}`,
            bab:
              typeof item.bab === 'number' && item.bab >= 1 && item.bab <= 10
                ? item.bab
                : semNum === 1
                ? 1
                : 6,
            kodeTp: typeof item.kodeTp === 'string' ? item.kodeTp : '',
            difficulty: validDiff.includes(item.difficulty) ? item.difficulty : 'Sedang',
            question: typeof item.question === 'string' ? item.question : '',
            options: safeOpts,
            correctIndex: cIdx,
            explanation: typeof item.explanation === 'string' ? item.explanation : '',
          };
        });

      sanitizedBank[key] = {
        kelas: kelasNum,
        semester: semNum,
        mode: 'sas',
        title:
          typeof rawPkg.title === 'string' && rawPkg.title
            ? rawPkg.title
            : `Asesmen Sumatif Akhir Semester ${semNum} (SAS ${semNum})`,
        timeAllocation:
          typeof rawPkg.timeAllocation === 'string' ? rawPkg.timeAllocation : '90 Menit',
        instructions: typeof rawPkg.instructions === 'string' ? rawPkg.instructions : '',
        items,
        updatedAt: typeof rawPkg.updatedAt === 'string' ? rawPkg.updatedAt : '',
      };
    }
    initial.bankSoal = sanitizedBank;
  }

  if (data.formatifSoal && typeof data.formatifSoal === 'object') {
    const validDiff: SoalDifficulty[] = ['Mudah', 'Sedang', 'Sukar'];
    const sanitizedFormatif: Record<string, ExamPackage> = {};
    for (const [key, rawPkg] of Object.entries(data.formatifSoal)) {
      if (!/^[1-6]-(10|[1-9])$/.test(key)) continue;
      if (!rawPkg || typeof rawPkg !== 'object' || !Array.isArray(rawPkg.items)) continue;
      const kelasNum = Number(key.split('-')[0]) as KelasLevel;
      const babNum = Number(key.split('-')[1]);
      const semNum: SemesterNumber = babNum <= 5 ? 1 : 2;
      const items: BankSoalItem[] = rawPkg.items
        .filter((item): item is BankSoalItem => Boolean(item && typeof item === 'object'))
        .map((item, idx) => {
          const opts = Array.isArray(item.options)
            ? item.options.filter((o): o is string => typeof o === 'string')
            : ['A', 'B', 'C'];
          const safeOpts = opts.length >= 2 ? opts : ['Opsi A', 'Opsi B', 'Opsi C'];
          const cIdx =
            typeof item.correctIndex === 'number' &&
            item.correctIndex >= 0 &&
            item.correctIndex < safeOpts.length
              ? item.correctIndex
              : 0;
          return {
            id: typeof item.id === 'string' && item.id ? item.id : `fmt-${key}-${idx + 1}`,
            bab: babNum,
            kodeTp: typeof item.kodeTp === 'string' ? item.kodeTp : '',
            difficulty: validDiff.includes(item.difficulty) ? item.difficulty : 'Sedang',
            question: typeof item.question === 'string' ? item.question : '',
            options: safeOpts,
            correctIndex: cIdx,
            explanation: typeof item.explanation === 'string' ? item.explanation : '',
          };
        });

      sanitizedFormatif[key] = {
        kelas: kelasNum,
        semester: semNum,
        mode: 'formatif',
        bab: babNum,
        title:
          typeof rawPkg.title === 'string' && rawPkg.title
            ? rawPkg.title
            : `Asesmen Formatif Akhir Bab ${babNum}`,
        timeAllocation:
          typeof rawPkg.timeAllocation === 'string' ? rawPkg.timeAllocation : '45 Menit',
        instructions: typeof rawPkg.instructions === 'string' ? rawPkg.instructions : '',
        items,
        updatedAt: typeof rawPkg.updatedAt === 'string' ? rawPkg.updatedAt : '',
      };
    }
    initial.formatifSoal = sanitizedFormatif;
  }

  return initial;
}

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialAppState();
    return normalizeAppState(JSON.parse(raw));
  } catch {
    return createInitialAppState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function rombelHasData(students: StudentRecord[]): boolean {
  return students.some((s) => {
    if (s.name.trim() !== '' || s.gender !== '' || s.sas1 !== null || s.sas2 !== null) return true;
    for (let bab = 1; bab <= 10; bab++) {
      const sc = s.scores[bab];
      if (sc && (sc.formatif !== null || sc.p.some((v) => v !== null))) return true;
      const att = s.attendance[bab];
      if (att && att.some((c) => c !== '')) return true;
    }
    if (s.monthlyAttendance) {
      for (const month of ALL_MONTH_NAMES) {
        const mAtt = s.monthlyAttendance[month];
        if (mAtt && mAtt.some((c) => c !== '')) return true;
      }
    }
    if (s.monthlyScores) {
      for (const month of ALL_MONTH_NAMES) {
        const mSc = s.monthlyScores[month];
        if (mSc && (mSc.formatif !== null || mSc.p.some((v) => v !== null))) return true;
      }
    }
    for (const sem of [1, 2] as const) {
      if (Object.values(s.hafalan[sem] || {}).some((v) => v !== null)) return true;
      if ((s.shalat[sem] || []).some((v) => v !== null)) return true;
      const k = s.keaktifan?.[sem];
      if (k && (k.level !== '' || k.date !== '' || k.note.trim() !== '')) {
        return true;
      }
    }
    return false;
  });
}

export function downloadJSONBackup(state: AppState): void {
  const payload = {
    ...state,
    exportedBy: 'SITTI MAHDALENA,S.Pd.Gr',
    exportedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `backup-administrasi-pai-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function compressImageFileToDataUrl(file: File, maxSize = 240): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const ratio = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/webp', 0.84));
      };
      img.onerror = () => reject(new Error('Gagal membaca gambar'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Gagal memuat berkas'));
    reader.readAsDataURL(file);
  });
}

export async function parseSpreadsheetStudents(
  file: File
): Promise<Array<{ name: string; gender: Gender }>> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const firstSheetName = wb.SheetNames[0];
  if (!firstSheetName) return [];
  const ws = wb.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Array<string | number>>(ws, { header: 1, defval: '' });

  const results: Array<{ name: string; gender: Gender }> = [];
  for (const row of rows) {
    if (results.length >= 30) break;
    const cells = row.map((c) => String(c ?? '').trim());
    if (cells.every((c) => c === '')) continue;

    // Skip obvious header rows
    const joinedLower = cells.join(' ').toLowerCase();
    if (
      joinedLower.includes('nama siswa') ||
      joinedLower.includes('rekap nilai') ||
      joinedLower.includes('daftar hadir') ||
      joinedLower.includes('rata-rata kelas') ||
      joinedLower.includes('total hadir')
    ) {
      continue;
    }

    let name = '';
    let gender: Gender = '';

    // Check if col 0 is numeric No (1..30) and col 1 is name
    if (/^\d{1,2}$/.test(cells[0]) && cells[1] && !/^(L|P)$/i.test(cells[1])) {
      name = cells[1];
      const g = (cells[2] || '').toUpperCase();
      if (g === 'L' || g === 'LAKI-LAKI') gender = 'L';
      else if (g === 'P' || g === 'PEREMPUAN') gender = 'P';
    } else if (cells[0] && !/^(Sekolah|Guru PAI|Tahun Pelajaran|KKTP|Keterangan)/i.test(cells[0])) {
      name = cells[0];
      const g = (cells[1] || '').toUpperCase();
      if (g === 'L' || g === 'LAKI-LAKI') gender = 'L';
      else if (g === 'P' || g === 'PEREMPUAN') gender = 'P';
    }

    if (name.trim() !== '') {
      results.push({ name: name.trim(), gender });
    }
  }

  return results;
}
