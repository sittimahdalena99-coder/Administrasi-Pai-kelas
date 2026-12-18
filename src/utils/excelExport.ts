import * as XLSX from 'xlsx';
import {
  ALL_ROMBEL_KEYS,
  CHAPTER_TITLES,
  KELAS_LIST,
  SEMESTER_BABS,
  SEMESTER_MONTHS,
  SHALAT_ASPECTS,
} from '../data/kurikulumMerdekaTP';
import { generateDefaultLearningKit, getLearningKitKey } from '../data/materiLkpdGenerator';
import {
  generateDefaultExamPackage,
  generateDefaultFormatifPackage,
  getBankSoalKey,
  getFormatifSoalKey,
} from '../data/bankSoalGenerator';
import {
  AppState,
  ChapterLearningKit,
  ExamPackage,
  KelasLevel,
  RombelKey,
  RombelLetter,
  SemesterNumber,
  StudentRecord,
  TujuanPembelajaran,
} from '../types/pai';
import {
  averageNumbers,
  calcAttendanceSummary,
  calcHafalanAverage,
  calcNilaiAkhirBab,
  calcNilaiAkhirSemester,
  calcRataFormatifSemester,
  calcRataLM,
  calcRataTahunan,
  calcShalatAverage,
} from './calculations';
import { rombelHasData } from './storage';

type CellObject = XLSX.CellObject;

const CREATOR_LABEL = 'Dibuat oleh SITTI MAHDALENA,S.Pd.Gr';

function numCell(value: number | null): CellObject | string {
  if (value === null || Number.isNaN(value)) return '';
  return { t: 'n', v: value, z: Number.isInteger(value) ? '0' : '0.0' };
}

function formulaCell(formula: string, cachedValue: number | null, format = '0.0'): CellObject {
  const cell: CellObject = {
    t: 'n',
    f: formula,
    z: format,
  };
  if (cachedValue !== null && !Number.isNaN(cachedValue)) {
    cell.v = cachedValue;
  }
  return cell;
}

function sanitizeSheetName(name: string): string {
  return name.replace(/[\\/?*[\]:]/g, '-').slice(0, 31);
}

function buildNilaiSheet(
  state: AppState,
  kelas: KelasLevel,
  rombelLetter: RombelLetter,
  semester: SemesterNumber
): XLSX.WorkSheet {
  const rombelKey = `${kelas}${rombelLetter}` as RombelKey;
  const students: StudentRecord[] = state.rombels[rombelKey] || [];
  const monthMetaMap = state.monthMeta?.[rombelKey] || {};
  const months = SEMESTER_MONTHS[semester];
  const { schoolName, teacherName, nip, subjectName, academicYear, kktp } = state.settings;

  const aoa: Array<Array<string | number | CellObject>> = [];
  const merges: XLSX.Range[] = [];

  // Rows 0..3: Metadata block
  aoa.push([`REKAP NILAI ${subjectName.toUpperCase()} — KELAS ${rombelKey} (SEMESTER ${semester})`]);
  aoa.push([
    'Sekolah:',
    schoolName || '[Isi Nama SD]',
    '',
    'Guru PAI:',
    teacherName || '[Isi Nama Guru & Gelar]',
    '',
    'NIP:',
    nip || '-',
  ]);
  aoa.push([
    'Tahun Pelajaran:',
    academicYear,
    '',
    'KKTP / KKM:',
    kktp,
    '',
    'Bobot Nilai:',
    'Formatif 50% · SAS 30% · Hadir 20%',
    '',
    CREATOR_LABEL,
  ]);
  aoa.push([]);

  // Row 4: Top-level merged header (6 Bulan)
  // Row 5: Pertemuan per Bulan
  // Row 6: P1..P5, Rata LM, Formatif, NA Bulan + SAS + Rekap
  // Row 7: Tanggal P1..P5
  const headerRow1: Array<string | number> = ['No', 'Nama Siswa', 'L/P'];
  const headerMonthRow: Array<string | number> = ['', '', ''];
  const headerRow2: Array<string | number> = ['', '', ''];
  const headerDateRow: Array<string | number> = ['', '', ''];

  merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: 14 } });
  merges.push({ s: { r: 4, c: 0 }, e: { r: 7, c: 0 } });
  merges.push({ s: { r: 4, c: 1 }, e: { r: 7, c: 1 } });
  merges.push({ s: { r: 4, c: 2 }, e: { r: 7, c: 2 } });

  let colCursor = 3;
  const monthNaColLetters: string[] = [];

  months.forEach((month, idx) => {
    const dates = monthMetaMap[month]?.dates || ['', '', '', '', ''];

    headerRow1.push(`Smt ${semester} - Bulan ${idx + 1}: ${month}`);
    headerMonthRow.push(`Pertemuan P1 - P5 & Formatif (${month})`);
    for (let i = 1; i < 8; i++) {
      headerRow1.push('');
      headerMonthRow.push('');
    }
    merges.push({ s: { r: 4, c: colCursor }, e: { r: 4, c: colCursor + 7 } });
    merges.push({ s: { r: 5, c: colCursor }, e: { r: 5, c: colCursor + 7 } });

    headerRow2.push('P1', 'P2', 'P3', 'P4', 'P5', 'Rata LM', 'Formatif', 'NA Bulan');
    headerDateRow.push(
      dates[0] || '-',
      dates[1] || '-',
      dates[2] || '-',
      dates[3] || '-',
      dates[4] || '-',
      '',
      '',
      ''
    );

    monthNaColLetters.push(XLSX.utils.encode_col(colCursor + 7));
    colCursor += 8;
  });

  // SAS & Summary columns before Rekapitulasi Nilai Akhir
  const sasStartCol = colCursor;
  headerRow1.push(`Evaluasi Akhir Smt ${semester}`, '', '');
  headerMonthRow.push('Formatif 50% · SAS 30% · Hadir 20%', '', '');
  merges.push({ s: { r: 4, c: sasStartCol }, e: { r: 4, c: sasStartCol + 2 } });
  merges.push({ s: { r: 5, c: sasStartCol }, e: { r: 5, c: sasStartCol + 2 } });
  headerRow2.push('Rata Bulan (50%)', `SAS Smt ${semester} (30%)`, 'Hadir % (20%)');
  headerDateRow.push('', '', '');

  const summaryStartCol = sasStartCol + 3;
  headerRow1.push('Rekapitulasi Nilai Akhir', '', '');
  headerMonthRow.push('Hasil Akhir Semester & Tahunan', '', '');
  merges.push({ s: { r: 4, c: summaryStartCol }, e: { r: 4, c: summaryStartCol + 2 } });
  merges.push({ s: { r: 5, c: summaryStartCol }, e: { r: 5, c: summaryStartCol + 2 } });
  headerRow2.push('NA Smt 1', 'NA Smt 2', 'Rata Tahunan');
  headerDateRow.push('', '', '');

  aoa.push(headerRow1);
  aoa.push(headerMonthRow);
  aoa.push(headerRow2);
  aoa.push(headerDateRow);

  // Student rows 1..30 (Excel row index starts at 9 in 1-based Excel because 8 header rows 0..7)
  const firstDataExcelRow = 9;
  const lastDataExcelRow = firstDataExcelRow + 29;

  students.forEach((student, idx) => {
    const excelRowNum = firstDataExcelRow + idx;
    const row: Array<string | number | CellObject> = [student.no, student.name, student.gender];

    let cIdx = 3;
    for (const month of months) {
      const ch = student.monthlyScores?.[month];
      const p1Col = XLSX.utils.encode_col(cIdx);
      const p5Col = XLSX.utils.encode_col(cIdx + 4);
      const rataCol = XLSX.utils.encode_col(cIdx + 5);
      const formCol = XLSX.utils.encode_col(cIdx + 6);

      for (let pi = 0; pi < 5; pi++) {
        row.push(numCell(ch?.p[pi] ?? null));
      }

      const rataVal = calcRataLM(ch);
      const rataFormula = `IF(COUNT(${p1Col}${excelRowNum}:${p5Col}${excelRowNum})>0,AVERAGE(${p1Col}${excelRowNum}:${p5Col}${excelRowNum}),"")`;
      row.push(formulaCell(rataFormula, rataVal));

      row.push(numCell(ch?.formatif ?? null));

      const naVal = calcNilaiAkhirBab(ch);
      const naFormula = `IF(AND(${rataCol}${excelRowNum}<>"",${formCol}${excelRowNum}<>""),AVERAGE(${rataCol}${excelRowNum},${formCol}${excelRowNum}),IF(${rataCol}${excelRowNum}<>"",${rataCol}${excelRowNum},IF(${formCol}${excelRowNum}<>"",${formCol}${excelRowNum},"")))`;
      row.push(formulaCell(naFormula, naVal));

      cIdx += 8;
    }

    const rataBulanVal = calcRataFormatifSemester(student, semester);
    const sasVal = semester === 1 ? student.sas1 : student.sas2;
    const hadirPctVal = calcAttendanceSummary(student, semester).percentage;

    const rataBulanColLetter = XLSX.utils.encode_col(sasStartCol);
    const sasColLetter = XLSX.utils.encode_col(sasStartCol + 1);
    const hadirColLetter = XLSX.utils.encode_col(sasStartCol + 2);
    const naList = monthNaColLetters.map((col) => `${col}${excelRowNum}`).join(',');

    row.push(formulaCell(`IF(COUNT(${naList})>0,AVERAGE(${naList}),"")`, rataBulanVal));
    row.push(numCell(sasVal));
    row.push(numCell(hadirPctVal));

    const s1Val = calcNilaiAkhirSemester(student, 1);
    const s2Val = calcNilaiAkhirSemester(student, 2);
    const annualVal = calcRataTahunan(student);

    const activeSmtFormula = `IF(AND(${rataBulanColLetter}${excelRowNum}="",${sasColLetter}${excelRowNum}=""),"",(IF(${rataBulanColLetter}${excelRowNum}="",0,${rataBulanColLetter}${excelRowNum})*0.5)+(IF(${sasColLetter}${excelRowNum}="",0,${sasColLetter}${excelRowNum})*0.3)+(IF(${hadirColLetter}${excelRowNum}="",0,${hadirColLetter}${excelRowNum})*0.2))`;

    if (semester === 1) {
      row.push(formulaCell(activeSmtFormula, s1Val));
      row.push(numCell(s2Val));
    } else {
      row.push(numCell(s1Val));
      row.push(formulaCell(activeSmtFormula, s2Val));
    }

    const s1ColLetter = XLSX.utils.encode_col(summaryStartCol);
    const s2ColLetter = XLSX.utils.encode_col(summaryStartCol + 1);
    row.push(
      formulaCell(
        `IF(COUNT(${s1ColLetter}${excelRowNum},${s2ColLetter}${excelRowNum})>0,AVERAGE(${s1ColLetter}${excelRowNum},${s2ColLetter}${excelRowNum}),"")`,
        annualVal
      )
    );

    aoa.push(row);
  });

  // Bottom Row: Rata-rata Kelas / Rombel
  const avgRow: Array<string | number | CellObject> = ['', `Rata-rata Kelas ${rombelKey}`, ''];
  const totalCols = 3 + months.length * 8 + 6;
  for (let c = 3; c < totalCols; c++) {
    const colLetter = XLSX.utils.encode_col(c);
    let cached: number | null = null;
    if (c < sasStartCol) {
      const rel = c - 3;
      const monthIndex = Math.floor(rel / 8);
      const subCol = rel % 8;
      const month = months[monthIndex];
      const vals = students.map((s) => {
        const ch = s.monthlyScores?.[month];
        if (subCol < 5) return ch?.p[subCol] ?? null;
        if (subCol === 5) return calcRataLM(ch);
        if (subCol === 6) return ch?.formatif ?? null;
        return calcNilaiAkhirBab(ch);
      });
      cached = averageNumbers(vals);
    } else if (c === sasStartCol) {
      cached = averageNumbers(students.map((s) => calcRataFormatifSemester(s, semester)));
    } else if (c === sasStartCol + 1) {
      cached = averageNumbers(students.map((s) => (semester === 1 ? s.sas1 : s.sas2)));
    } else if (c === sasStartCol + 2) {
      cached = averageNumbers(students.map((s) => calcAttendanceSummary(s, semester).percentage));
    } else if (c === summaryStartCol) {
      cached = averageNumbers(students.map((s) => calcNilaiAkhirSemester(s, 1)));
    } else if (c === summaryStartCol + 1) {
      cached = averageNumbers(students.map((s) => calcNilaiAkhirSemester(s, 2)));
    } else {
      cached = averageNumbers(students.map((s) => calcRataTahunan(s)));
    }

    avgRow.push(
      formulaCell(
        `IF(COUNT(${colLetter}${firstDataExcelRow}:${colLetter}${lastDataExcelRow})>0,AVERAGE(${colLetter}${firstDataExcelRow}:${colLetter}${lastDataExcelRow}),"")`,
        cached
      )
    );
  }
  aoa.push(avgRow);

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!merges'] = merges;

  const cols: XLSX.ColInfo[] = [{ wch: 5 }, { wch: 28 }, { wch: 5 }];
  for (let i = 0; i < months.length; i++) {
    cols.push(
      { wch: 10 },
      { wch: 10 },
      { wch: 10 },
      { wch: 10 },
      { wch: 10 },
      { wch: 9 },
      { wch: 11 },
      { wch: 9 }
    );
  }
  cols.push(
    { wch: 14 },
    { wch: 13 },
    { wch: 12 },
    { wch: 10 },
    { wch: 10 },
    { wch: 13 }
  );
  ws['!cols'] = cols;

  return ws;
}

function buildHadirSheet(
  state: AppState,
  kelas: KelasLevel,
  rombelLetter: RombelLetter,
  semester: SemesterNumber
): XLSX.WorkSheet {
  const rombelKey = `${kelas}${rombelLetter}` as RombelKey;
  const students: StudentRecord[] = state.rombels[rombelKey] || [];
  const monthMetaMap = state.monthMeta?.[rombelKey] || {};
  const months = SEMESTER_MONTHS[semester];
  const { schoolName, teacherName, nip, subjectName, academicYear } = state.settings;

  const aoa: Array<Array<string | number | CellObject>> = [];
  const merges: XLSX.Range[] = [];

  aoa.push([`DAFTAR HADIR ${subjectName.toUpperCase()} — KELAS ${rombelKey} (SEMESTER ${semester})`]);
  aoa.push([
    'Sekolah:',
    schoolName || '[Isi Nama SD]',
    '',
    'Guru PAI:',
    teacherName || '[Isi Nama Guru & Gelar]',
    '',
    'NIP:',
    nip || '-',
  ]);
  aoa.push([
    'Tahun Pelajaran:',
    academicYear,
    '',
    'Keterangan:',
    'H=Hadir, S=Sakit, I=Izin, A=Alpa',
    '',
    CREATOR_LABEL,
  ]);
  aoa.push([]);

  const headerRow1: Array<string | number> = ['No', 'Nama Siswa', 'L/P'];
  const headerMonthRow: Array<string | number> = ['', '', ''];
  const headerRow2: Array<string | number> = ['', '', ''];
  const headerDateRow: Array<string | number> = ['', '', ''];

  merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: 12 } });
  merges.push({ s: { r: 4, c: 0 }, e: { r: 7, c: 0 } });
  merges.push({ s: { r: 4, c: 1 }, e: { r: 7, c: 1 } });
  merges.push({ s: { r: 4, c: 2 }, e: { r: 7, c: 2 } });

  let colCursor = 3;
  months.forEach((month, idx) => {
    const dates = monthMetaMap[month]?.dates || ['', '', '', '', ''];

    headerRow1.push(`Smt ${semester} - Bulan ${idx + 1}: ${month}`, '', '', '', '');
    headerMonthRow.push(`Pertemuan P1 - P5 (${month})`, '', '', '', '');
    merges.push({ s: { r: 4, c: colCursor }, e: { r: 4, c: colCursor + 4 } });
    merges.push({ s: { r: 5, c: colCursor }, e: { r: 5, c: colCursor + 4 } });

    headerRow2.push('P1', 'P2', 'P3', 'P4', 'P5');
    headerDateRow.push(
      dates[0] || '-',
      dates[1] || '-',
      dates[2] || '-',
      dates[3] || '-',
      dates[4] || '-'
    );
    colCursor += 5;
  });

  const recapStartCol = colCursor;
  headerRow1.push('Rekap Kehadiran Semester (6 Bulan)', '', '', '', '');
  headerMonthRow.push(`Total Semester ${semester}`, '', '', '', '');
  merges.push({ s: { r: 4, c: recapStartCol }, e: { r: 4, c: recapStartCol + 4 } });
  merges.push({ s: { r: 5, c: recapStartCol }, e: { r: 5, c: recapStartCol + 4 } });
  headerRow2.push('H', 'S', 'I', 'A', 'Kehadiran (%)');
  headerDateRow.push('', '', '', '', '');

  aoa.push(headerRow1);
  aoa.push(headerMonthRow);
  aoa.push(headerRow2);
  aoa.push(headerDateRow);

  const firstDataRow = 9;
  const lastDataRow = 38;
  const firstAttCol = XLSX.utils.encode_col(3);
  const lastAttCol = XLSX.utils.encode_col(recapStartCol - 1);

  students.forEach((student, idx) => {
    const r = firstDataRow + idx;
    const row: Array<string | number | CellObject> = [student.no, student.name, student.gender];

    for (const month of months) {
      const attRow = student.monthlyAttendance?.[month] || ['', '', '', '', ''];
      row.push(attRow[0], attRow[1], attRow[2], attRow[3], attRow[4]);
    }

    const recap = calcAttendanceSummary(student, semester);
    const hCol = XLSX.utils.encode_col(recapStartCol);
    const aCol = XLSX.utils.encode_col(recapStartCol + 3);

    row.push(formulaCell(`COUNTIF(${firstAttCol}${r}:${lastAttCol}${r},"H")`, recap.H, '0'));
    row.push(formulaCell(`COUNTIF(${firstAttCol}${r}:${lastAttCol}${r},"S")`, recap.S, '0'));
    row.push(formulaCell(`COUNTIF(${firstAttCol}${r}:${lastAttCol}${r},"I")`, recap.I, '0'));
    row.push(formulaCell(`COUNTIF(${firstAttCol}${r}:${lastAttCol}${r},"A")`, recap.A, '0'));
    row.push(
      formulaCell(
        `IF(SUM(${hCol}${r}:${aCol}${r})>0,(${hCol}${r}/SUM(${hCol}${r}:${aCol}${r}))*100,"")`,
        recap.percentage,
        '0.0'
      )
    );

    aoa.push(row);
  });

  const summaryRow: Array<string | number | CellObject> = ['', `Total / Rata-rata ${rombelKey}`, ''];
  for (let c = 3; c < recapStartCol; c++) {
    const colL = XLSX.utils.encode_col(c);
    summaryRow.push(
      formulaCell(
        `COUNTIF(${colL}${firstDataRow}:${colL}${lastDataRow},"H")`,
        students.filter((st) => {
          const rel = c - 3;
          const month = months[Math.floor(rel / 5)];
          const pIdx = rel % 5;
          return st.monthlyAttendance?.[month]?.[pIdx] === 'H';
        }).length,
        '0'
      )
    );
  }
  for (let offset = 0; offset < 4; offset++) {
    const colL = XLSX.utils.encode_col(recapStartCol + offset);
    const code = (['H', 'S', 'I', 'A'] as const)[offset];
    const totalCode = students.reduce((acc, st) => acc + calcAttendanceSummary(st, semester)[code], 0);
    summaryRow.push(formulaCell(`SUM(${colL}${firstDataRow}:${colL}${lastDataRow})`, totalCode, '0'));
  }
  const pctColL = XLSX.utils.encode_col(recapStartCol + 4);
  const avgPct = averageNumbers(students.map((st) => calcAttendanceSummary(st, semester).percentage));
  summaryRow.push(
    formulaCell(
      `IF(COUNT(${pctColL}${firstDataRow}:${pctColL}${lastDataRow})>0,AVERAGE(${pctColL}${firstDataRow}:${pctColL}${lastDataRow}),"")`,
      avgPct,
      '0.0'
    )
  );
  aoa.push(summaryRow);

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!merges'] = merges;

  const cols: XLSX.ColInfo[] = [{ wch: 5 }, { wch: 28 }, { wch: 5 }];
  for (let i = 0; i < months.length * 5; i++) cols.push({ wch: 10 });
  cols.push({ wch: 6 }, { wch: 6 }, { wch: 6 }, { wch: 6 }, { wch: 14 });
  ws['!cols'] = cols;

  return ws;
}

function buildHafalanSheet(
  state: AppState,
  kelas: KelasLevel,
  rombelLetter: RombelLetter,
  semester: SemesterNumber
): XLSX.WorkSheet {
  const rombelKey = `${kelas}${rombelLetter}` as RombelKey;
  const students = state.rombels[rombelKey] || [];
  const surahs = state.customSurahs[kelas]?.[semester] || [];
  const { schoolName, teacherName, nip, academicYear, kktp } = state.settings;

  const aoa: Array<Array<string | number | CellObject>> = [
    [`PENILAIAN PRAKTIK HAFALAN SURAH PENDEK — KELAS ${rombelKey} (SEMESTER ${semester})`],
    ['Sekolah:', schoolName || '[Isi Nama SD]', 'Guru PAI:', teacherName || '[Isi Nama Guru & Gelar]', 'NIP:', nip || '-'],
    ['Tahun Pelajaran:', academicYear, 'KKTP:', kktp, '', CREATOR_LABEL],
    [],
    ['No', 'Nama Siswa', 'L/P', ...surahs, 'Rata-rata', 'Keterangan', 'Catatan Guru'],
  ];

  const firstRow = 6;
  const surahStartCol = 3;
  const surahEndCol = surahStartCol + surahs.length - 1;

  students.forEach((s, idx) => {
    const r = firstRow + idx;
    const row: Array<string | number | CellObject> = [s.no, s.name, s.gender];
    for (const surah of surahs) {
      row.push(numCell(s.hafalan?.[semester]?.[surah] ?? null));
    }
    const avg = calcHafalanAverage(s, semester, surahs);
    if (surahs.length > 0) {
      const startL = XLSX.utils.encode_col(surahStartCol);
      const endL = XLSX.utils.encode_col(surahEndCol);
      row.push(formulaCell(`IF(COUNT(${startL}${r}:${endL}${r})>0,AVERAGE(${startL}${r}:${endL}${r}),"")`, avg));
    } else {
      row.push('');
    }
    row.push(avg === null ? '' : avg >= kktp ? 'Tuntas' : 'Perlu Bimbingan');
    row.push(s.hafalanNotes?.[semester] || '');
    aoa.push(row);
  });

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: Math.max(5, surahs.length + 5) } }];
  ws['!cols'] = [
    { wch: 5 },
    { wch: 28 },
    { wch: 5 },
    ...surahs.map(() => ({ wch: 16 })),
    { wch: 11 },
    { wch: 16 },
    { wch: 28 },
  ];
  return ws;
}

function buildShalatSheet(
  state: AppState,
  kelas: KelasLevel,
  rombelLetter: RombelLetter,
  semester: SemesterNumber
): XLSX.WorkSheet {
  const rombelKey = `${kelas}${rombelLetter}` as RombelKey;
  const students = state.rombels[rombelKey] || [];
  const { schoolName, teacherName, nip, academicYear, kktp } = state.settings;

  const aoa: Array<Array<string | number | CellObject>> = [
    [`PENILAIAN PRAKTIK SHALAT — KELAS ${rombelKey} (SEMESTER ${semester})`],
    ['Sekolah:', schoolName || '[Isi Nama SD]', 'Guru PAI:', teacherName || '[Isi Nama Guru & Gelar]', 'NIP:', nip || '-'],
    ['Tahun Pelajaran:', academicYear, 'KKTP:', kktp, '', CREATOR_LABEL],
    [],
    ['No', 'Nama Siswa', 'L/P', ...SHALAT_ASPECTS.map((a) => a.label), 'Nilai Akhir', 'Keterangan', 'Catatan Guru'],
  ];

  const firstRow = 6;
  students.forEach((s, idx) => {
    const r = firstRow + idx;
    const scores = s.shalat?.[semester] || [null, null, null, null, null];
    const avg = calcShalatAverage(s, semester);
    const row: Array<string | number | CellObject> = [
      s.no,
      s.name,
      s.gender,
      ...scores.map((v) => numCell(v)),
      formulaCell(`IF(COUNT(D${r}:H${r})>0,AVERAGE(D${r}:H${r}),"")`, avg),
      avg === null ? '' : avg >= kktp ? 'Tuntas' : 'Perlu Bimbingan',
      s.shalatNotes?.[semester] || '',
    ];
    aoa.push(row);
  });

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 10 } }];
  ws['!cols'] = [
    { wch: 5 },
    { wch: 28 },
    { wch: 5 },
    { wch: 22 },
    { wch: 20 },
    { wch: 22 },
    { wch: 24 },
    { wch: 20 },
    { wch: 11 },
    { wch: 16 },
    { wch: 28 },
  ];
  return ws;
}

function studentsHaveKeaktifanData(students: StudentRecord[]): boolean {
  return students.some((s) =>
    ([1, 2] as const).some((sem) => {
      const k = s.keaktifan?.[sem];
      return k && (k.level !== '' || k.date !== '' || k.note.trim() !== '');
    })
  );
}

function buildKeaktifanSheet(
  state: AppState,
  kelas: KelasLevel,
  rombelLetter: RombelLetter,
  semester: SemesterNumber
): XLSX.WorkSheet {
  const rombelKey = `${kelas}${rombelLetter}` as RombelKey;
  const students = state.rombels[rombelKey] || [];
  const { schoolName, teacherName, nip, academicYear, kktp } = state.settings;

  const aoa: Array<Array<string | number | CellObject>> = [
    [`CATATAN KEAKTIFAN SISWA — KELAS ${rombelKey} (SEMESTER ${semester})`],
    ['Sekolah:', schoolName || '[Isi Nama SD]', 'Guru PAI:', teacherName || '[Isi Nama Guru & Gelar]', 'NIP:', nip || '-'],
    ['Tahun Pelajaran:', academicYear, 'KKTP:', kktp, '', CREATOR_LABEL],
    [],
    [
      'No',
      'Nama Siswa',
      'L/P',
      'Predikat Keaktifan',
      'Tanggal',
      'Catatan Keaktifan Siswa',
    ],
  ];

  students.forEach((s) => {
    const rec = s.keaktifan?.[semester];
    aoa.push([
      s.no,
      s.name,
      s.gender,
      rec?.level || '',
      rec?.date || '',
      rec?.note || '',
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }];
  ws['!cols'] = [
    { wch: 5 },
    { wch: 30 },
    { wch: 5 },
    { wch: 20 },
    { wch: 14 },
    { wch: 48 },
  ];
  return ws;
}

function buildTPSheet(
  state: AppState,
  tpItems: TujuanPembelajaran[],
  titleLabel: string
): XLSX.WorkSheet {
  const { schoolName, teacherName, nip, academicYear } = state.settings;
  const aoa: Array<Array<string | number>> = [
    [`TUJUAN PEMBELAJARAN (TP) PAI & BUDI PEKERTI — ${titleLabel}`],
    [
      'Sekolah:',
      schoolName || '[Isi Nama SD]',
      'Guru PAI:',
      teacherName || '[Isi Nama Guru & Gelar]',
      'NIP:',
      nip || '-',
      'Tahun:',
      academicYear,
    ],
    [CREATOR_LABEL],
    ['No', 'Kelas', 'Rombel', 'Semester', 'Bab', 'Lingkup Materi', 'Kode TP', 'Deskripsi Tujuan Pembelajaran'],
  ];

  const sorted = [...tpItems].sort((a, b) =>
    a.kelas !== b.kelas
      ? a.kelas - b.kelas
      : a.bab !== b.bab
      ? a.bab - b.bab
      : a.kodeTp.localeCompare(b.kodeTp)
  );

  sorted.forEach((tp, idx) => {
    aoa.push([
      idx + 1,
      `Kelas ${tp.kelas}`,
      tp.rombel === 'Semua' ? 'A, B, C, D' : tp.rombel,
      `Semester ${tp.semester}`,
      `Bab ${tp.bab}`,
      tp.lingkupMateri,
      tp.kodeTp,
      tp.deskripsi,
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 7 } }];
  ws['!cols'] = [
    { wch: 5 },
    { wch: 10 },
    { wch: 13 },
    { wch: 12 },
    { wch: 9 },
    { wch: 38 },
    { wch: 11 },
    { wch: 68 },
  ];
  return ws;
}

function buildMateriLkpdSheet(
  state: AppState,
  kelas: KelasLevel,
  semester: SemesterNumber
): XLSX.WorkSheet {
  const { schoolName, teacherName, nip, subjectName, academicYear } = state.settings;
  const babs = SEMESTER_BABS[semester];

  const aoa: Array<Array<string | number>> = [
    [`RINGKASAN MATERI 3 PERTEMUAN & LKPD — KELAS ${kelas} (SEMESTER ${semester})`],
    [
      'Sekolah:',
      schoolName || '[Isi Nama SD]',
      'Guru PAI:',
      teacherName || '[Isi Nama Guru & Gelar]',
      'NIP:',
      nip || '-',
    ],
    ['Mapel:', subjectName, 'Tahun:', academicYear, '', CREATOR_LABEL],
    [],
    [
      'Bab',
      'Lingkup Materi',
      'Pertemuan',
      'Tanggal',
      'Judul Pertemuan',
      'Kode TP Tertaut',
      'Ringkasan Materi',
      'Poin Penting',
      'Dalil / Pesan Utama',
      'Judul LKPD',
      'Tujuan Kegiatan LKPD',
      'Daftar Tugas / Soal LKPD',
    ],
  ];

  for (const bab of babs) {
    const key = getLearningKitKey(kelas, bab);
    const kit: ChapterLearningKit =
      state.learningKits?.[key] || generateDefaultLearningKit(kelas, bab, state.tpList);
    const babTitle = CHAPTER_TITLES[kelas][bab] || `Bab ${bab}`;

    for (const m of kit.meetings) {
      const tugasStr = m.lkpd.tasks
        .map((t, i) => {
          const opts = t.options && t.options.length > 0 ? ` (${t.options.join(' | ')})` : '';
          return `${i + 1}. [${t.type}] ${t.prompt}${opts}`;
        })
        .join('\n');

      aoa.push([
        `Bab ${bab}`,
        babTitle,
        `Pertemuan ${m.pertemuan}`,
        m.tanggal || '-',
        m.judulPertemuan,
        m.lkpd.linkedTpCodes.join(', ') || '-',
        m.ringkasanMateri,
        m.poinPenting.join(' | '),
        m.ayatAtauDalil,
        m.lkpd.title,
        m.lkpd.tujuanKegiatan,
        tugasStr,
      ]);
    }
  }

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 11 } }];
  ws['!cols'] = [
    { wch: 8 },
    { wch: 28 },
    { wch: 13 },
    { wch: 13 },
    { wch: 32 },
    { wch: 16 },
    { wch: 52 },
    { wch: 42 },
    { wch: 38 },
    { wch: 30 },
    { wch: 42 },
    { wch: 64 },
  ];
  return ws;
}

export function exportMateriLkpdExcel(
  state: AppState,
  kelas: KelasLevel,
  semester: SemesterNumber
): void {
  const wb = XLSX.utils.book_new();
  const ws = buildMateriLkpdSheet(state, kelas, semester);
  XLSX.utils.book_append_sheet(wb, ws, sanitizeSheetName(`Materi LKPD Kls ${kelas} S${semester}`));
  XLSX.writeFile(wb, `Materi_3Pertemuan_LKPD_PAI_Kelas${kelas}_Smt${semester}.xlsx`);
}

function buildBankSoalSheet(
  state: AppState,
  kelas: KelasLevel,
  semester: SemesterNumber
): XLSX.WorkSheet {
  const key = getBankSoalKey(kelas, semester);
  const pkg: ExamPackage =
    state.bankSoal?.[key] || generateDefaultExamPackage(kelas, semester, state.tpList);
  const { schoolName, teacherName, nip, subjectName, academicYear } = state.settings;
  const optionLetters = ['A', 'B', 'C', 'D'];

  const aoa: Array<Array<string | number>> = [
    [`BANK SOAL SUMATIF AKHIR SEMESTER ${semester} — ${subjectName.toUpperCase()} KELAS ${kelas}`],
    [
      'Sekolah:',
      schoolName || '[Isi Nama SD]',
      'Guru PAI:',
      teacherName || '[Isi Nama Guru & Gelar]',
      'NIP:',
      nip || '-',
    ],
    [
      'Tahun Pelajaran:',
      academicYear,
      'Jumlah Soal:',
      `${pkg.items.length} Nomor Pilihan Ganda`,
      'Waktu:',
      pkg.timeAllocation,
      CREATOR_LABEL,
    ],
    [],
    [
      'No',
      'Bab',
      'Lingkup Materi',
      'Kode TP',
      'Tingkat Kesukaran',
      'Pertanyaan Soal Pilihan Ganda',
      'Opsi A',
      'Opsi B',
      'Opsi C',
      'Opsi D',
      'Kunci Jawaban',
      'Pembahasan / Keterangan',
    ],
  ];

  pkg.items.forEach((item, idx) => {
    aoa.push([
      idx + 1,
      `Bab ${item.bab}`,
      CHAPTER_TITLES[kelas][item.bab] || `Bab ${item.bab}`,
      item.kodeTp,
      item.difficulty,
      item.question,
      item.options[0] || '',
      item.options[1] || '',
      item.options[2] || '',
      item.options[3] || '',
      optionLetters[item.correctIndex] || 'A',
      item.explanation || '',
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 11 } }];
  ws['!cols'] = [
    { wch: 5 },
    { wch: 8 },
    { wch: 28 },
    { wch: 10 },
    { wch: 14 },
    { wch: 54 },
    { wch: 26 },
    { wch: 26 },
    { wch: 26 },
    { wch: 26 },
    { wch: 12 },
    { wch: 38 },
  ];
  return ws;
}

export function exportBankSoalExcel(
  state: AppState,
  kelas: KelasLevel,
  semester: SemesterNumber
): void {
  const wb = XLSX.utils.book_new();
  const ws = buildBankSoalSheet(state, kelas, semester);
  XLSX.utils.book_append_sheet(wb, ws, sanitizeSheetName(`Bank Soal Kls ${kelas} S${semester}`));
  XLSX.writeFile(wb, `Bank_Soal_SAS_PAI_Kelas${kelas}_Smt${semester}.xlsx`);
}

function buildFormatifSoalSheet(
  state: AppState,
  kelas: KelasLevel,
  bab: number
): XLSX.WorkSheet {
  const key = getFormatifSoalKey(kelas, bab);
  const pkg: ExamPackage =
    state.formatifSoal?.[key] || generateDefaultFormatifPackage(kelas, bab, state.tpList);
  const { schoolName, teacherName, nip, subjectName, academicYear } = state.settings;
  const optionLetters = ['A', 'B', 'C', 'D'];
  const babTitle = CHAPTER_TITLES[kelas][bab] || `Bab ${bab}`;

  const aoa: Array<Array<string | number>> = [
    [`BANK SOAL FORMATIF AKHIR BAB ${bab} (${babTitle.toUpperCase()}) — ${subjectName.toUpperCase()} KELAS ${kelas}`],
    [
      'Sekolah:',
      schoolName || '[Isi Nama SD]',
      'Guru PAI:',
      teacherName || '[Isi Nama Guru & Gelar]',
      'NIP:',
      nip || '-',
    ],
    [
      'Tahun Pelajaran:',
      academicYear,
      'Jumlah Soal:',
      `${pkg.items.length} Nomor Pilihan Ganda`,
      'Waktu:',
      pkg.timeAllocation,
      CREATOR_LABEL,
    ],
    [],
    [
      'No',
      'Bab',
      'Lingkup Materi',
      'Kode TP',
      'Tingkat Kesukaran',
      'Pertanyaan Soal Pilihan Ganda',
      'Opsi A',
      'Opsi B',
      'Opsi C',
      'Opsi D',
      'Kunci Jawaban',
      'Pembahasan / Keterangan',
    ],
  ];

  pkg.items.forEach((item, idx) => {
    aoa.push([
      idx + 1,
      `Bab ${bab}`,
      babTitle,
      item.kodeTp,
      item.difficulty,
      item.question,
      item.options[0] || '',
      item.options[1] || '',
      item.options[2] || '',
      item.options[3] || '',
      optionLetters[item.correctIndex] || 'A',
      item.explanation || '',
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 11 } }];
  ws['!cols'] = [
    { wch: 5 },
    { wch: 8 },
    { wch: 28 },
    { wch: 10 },
    { wch: 14 },
    { wch: 54 },
    { wch: 26 },
    { wch: 26 },
    { wch: 26 },
    { wch: 26 },
    { wch: 12 },
    { wch: 38 },
  ];
  return ws;
}

export function exportFormatifSoalExcel(
  state: AppState,
  kelas: KelasLevel,
  semester: SemesterNumber
): void {
  const wb = XLSX.utils.book_new();
  const babs = SEMESTER_BABS[semester];
  for (const bab of babs) {
    const ws = buildFormatifSoalSheet(state, kelas, bab);
    XLSX.utils.book_append_sheet(wb, ws, sanitizeSheetName(`Formatif Bab ${bab} Kls ${kelas}`));
  }
  XLSX.writeFile(wb, `Bank_Soal_Formatif_Bab_PAI_Kelas${kelas}_Smt${semester}.xlsx`);
}

export function exportNilaiExcel(
  state: AppState,
  kelas: KelasLevel,
  rombelLetter: RombelLetter,
  semester: SemesterNumber
): void {
  const wb = XLSX.utils.book_new();
  const ws = buildNilaiSheet(state, kelas, rombelLetter, semester);
  XLSX.utils.book_append_sheet(wb, ws, sanitizeSheetName(`Nilai ${kelas}${rombelLetter} Smt ${semester}`));
  XLSX.writeFile(wb, `Rekap_Nilai_PAI_${kelas}${rombelLetter}_Smt${semester}.xlsx`);
}

export function exportHadirExcel(
  state: AppState,
  kelas: KelasLevel,
  rombelLetter: RombelLetter,
  semester: SemesterNumber
): void {
  const wb = XLSX.utils.book_new();
  const ws = buildHadirSheet(state, kelas, rombelLetter, semester);
  XLSX.utils.book_append_sheet(wb, ws, sanitizeSheetName(`Hadir ${kelas}${rombelLetter} Smt ${semester}`));
  XLSX.writeFile(wb, `Daftar_Hadir_PAI_${kelas}${rombelLetter}_Smt${semester}.xlsx`);
}

export function exportHafalanExcel(
  state: AppState,
  kelas: KelasLevel,
  rombelLetter: RombelLetter,
  semester: SemesterNumber
): void {
  const wb = XLSX.utils.book_new();
  const ws = buildHafalanSheet(state, kelas, rombelLetter, semester);
  XLSX.utils.book_append_sheet(wb, ws, sanitizeSheetName(`Hafalan ${kelas}${rombelLetter} Smt ${semester}`));
  XLSX.writeFile(wb, `Hafalan_Surah_PAI_${kelas}${rombelLetter}_Smt${semester}.xlsx`);
}

export function exportShalatExcel(
  state: AppState,
  kelas: KelasLevel,
  rombelLetter: RombelLetter,
  semester: SemesterNumber
): void {
  const wb = XLSX.utils.book_new();
  const ws = buildShalatSheet(state, kelas, rombelLetter, semester);
  XLSX.utils.book_append_sheet(wb, ws, sanitizeSheetName(`Shalat ${kelas}${rombelLetter} Smt ${semester}`));
  XLSX.writeFile(wb, `Praktik_Shalat_PAI_${kelas}${rombelLetter}_Smt${semester}.xlsx`);
}

export function exportKeaktifanExcel(
  state: AppState,
  kelas: KelasLevel,
  rombelLetter: RombelLetter,
  semester: SemesterNumber
): void {
  const wb = XLSX.utils.book_new();
  const ws = buildKeaktifanSheet(state, kelas, rombelLetter, semester);
  XLSX.utils.book_append_sheet(wb, ws, sanitizeSheetName(`Keaktifan ${kelas}${rombelLetter} Smt ${semester}`));
  XLSX.writeFile(wb, `Catatan_Keaktifan_PAI_${kelas}${rombelLetter}_Smt${semester}.xlsx`);
}

export function exportTPExcel(state: AppState, kelasFilter: 'Semua' | KelasLevel): void {
  const wb = XLSX.utils.book_new();
  if (kelasFilter === 'Semua') {
    for (const k of KELAS_LIST) {
      const items = state.tpList.filter((tp) => tp.kelas === k);
      const ws = buildTPSheet(state, items, `KELAS ${k}`);
      XLSX.utils.book_append_sheet(wb, ws, `TP Kelas ${k}`);
    }
    XLSX.writeFile(wb, `Tujuan_Pembelajaran_PAI_Kelas_1-6.xlsx`);
  } else {
    const items = state.tpList.filter((tp) => tp.kelas === kelasFilter);
    const ws = buildTPSheet(state, items, `KELAS ${kelasFilter}`);
    XLSX.utils.book_append_sheet(wb, ws, `TP Kelas ${kelasFilter}`);
    XLSX.writeFile(wb, `Tujuan_Pembelajaran_PAI_Kelas_${kelasFilter}.xlsx`);
  }
}

export function buildFullWorkbook(
  state: AppState,
  activeKelas: KelasLevel,
  activeRombelLetter: RombelLetter
): { wb: XLSX.WorkBook; fileName: string } {
  const wb = XLSX.utils.book_new();
  const activeKey = `${activeKelas}${activeRombelLetter}` as RombelKey;

  const summaryRows: Array<Array<string | number>> = [
    ['ADMINISTRASI GURU PAI & BUDI PEKERTI SD — KURIKULUM MERDEKA'],
    [CREATOR_LABEL],
    [],
    ['Nama Sekolah', state.settings.schoolName || '[Isi Nama SD]'],
    ['Nama Guru PAI', state.settings.teacherName || '[Isi Nama Guru & Gelar]'],
    ['NIP', state.settings.nip || '-'],
    ['Mata Pelajaran', state.settings.subjectName],
    ['Tahun Pelajaran', state.settings.academicYear],
    ['KKTP / KKM PAI', state.settings.kktp],
    ['Rumus Nilai Semester', 'Formatif 50% + SAS 30% + Kehadiran 20%'],
    [],
    ['Ringkasan Rombel Terisi', 'Jumlah Siswa Terdata'],
  ];

  const rombelsToExport: RombelKey[] = [];
  for (const key of ALL_ROMBEL_KEYS) {
    const students = state.rombels[key];
    const has = rombelHasData(students);
    if (has || key === activeKey) {
      rombelsToExport.push(key);
      const namedCount = students.filter((s) => s.name.trim() !== '').length;
      summaryRows.push([`Kelas ${key}`, namedCount]);
    }
  }

  const wsIdentitas = XLSX.utils.aoa_to_sheet(summaryRows);
  wsIdentitas['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 3 } }];
  wsIdentitas['!cols'] = [{ wch: 28 }, { wch: 44 }];
  XLSX.utils.book_append_sheet(wb, wsIdentitas, 'Identitas');

  for (const key of rombelsToExport) {
    const k = Number(key[0]) as KelasLevel;
    const r = key[1] as RombelLetter;
    XLSX.utils.book_append_sheet(wb, buildNilaiSheet(state, k, r, 1), sanitizeSheetName(`Nilai ${key} Smt1`));
    XLSX.utils.book_append_sheet(wb, buildNilaiSheet(state, k, r, 2), sanitizeSheetName(`Nilai ${key} Smt2`));
    XLSX.utils.book_append_sheet(wb, buildHadirSheet(state, k, r, 1), sanitizeSheetName(`Hadir ${key} Smt1`));
    XLSX.utils.book_append_sheet(wb, buildHadirSheet(state, k, r, 2), sanitizeSheetName(`Hadir ${key} Smt2`));
    XLSX.utils.book_append_sheet(wb, buildHafalanSheet(state, k, r, 1), sanitizeSheetName(`Hafalan ${key} S1`));
    XLSX.utils.book_append_sheet(wb, buildHafalanSheet(state, k, r, 2), sanitizeSheetName(`Hafalan ${key} S2`));
    XLSX.utils.book_append_sheet(wb, buildShalatSheet(state, k, r, 1), sanitizeSheetName(`Shalat ${key} S1`));
    XLSX.utils.book_append_sheet(wb, buildShalatSheet(state, k, r, 2), sanitizeSheetName(`Shalat ${key} S2`));
    if (k === 1 || studentsHaveKeaktifanData(state.rombels[key])) {
      XLSX.utils.book_append_sheet(wb, buildKeaktifanSheet(state, k, r, 1), sanitizeSheetName(`Aktif ${key} S1`));
      XLSX.utils.book_append_sheet(wb, buildKeaktifanSheet(state, k, r, 2), sanitizeSheetName(`Aktif ${key} S2`));
    }
  }

  for (const k of KELAS_LIST) {
    const items = state.tpList.filter((tp) => tp.kelas === k);
    XLSX.utils.book_append_sheet(wb, buildTPSheet(state, items, `KELAS ${k}`), `TP Kelas ${k}`);
  }

  XLSX.utils.book_append_sheet(
    wb,
    buildMateriLkpdSheet(state, activeKelas, 1),
    sanitizeSheetName(`Materi LKPD ${activeKelas} S1`)
  );
  XLSX.utils.book_append_sheet(
    wb,
    buildMateriLkpdSheet(state, activeKelas, 2),
    sanitizeSheetName(`Materi LKPD ${activeKelas} S2`)
  );
  XLSX.utils.book_append_sheet(
    wb,
    buildBankSoalSheet(state, activeKelas, 1),
    sanitizeSheetName(`Soal SAS ${activeKelas} S1`)
  );
  XLSX.utils.book_append_sheet(
    wb,
    buildBankSoalSheet(state, activeKelas, 2),
    sanitizeSheetName(`Soal SAS ${activeKelas} S2`)
  );
  for (let bab = 1; bab <= 10; bab++) {
    XLSX.utils.book_append_sheet(
      wb,
      buildFormatifSoalSheet(state, activeKelas, bab),
      sanitizeSheetName(`Formatif ${activeKelas} Bab ${bab}`)
    );
  }

  const yearSlug = state.settings.academicYear.replace(/[^0-9A-Za-z-]/g, '-');
  return {
    wb,
    fileName: `Administrasi_PAI_Lengkap_${yearSlug}.xlsx`,
  };
}

export function exportFullWorkbook(
  state: AppState,
  activeKelas: KelasLevel,
  activeRombelLetter: RombelLetter
): void {
  const { wb, fileName } = buildFullWorkbook(state, activeKelas, activeRombelLetter);
  XLSX.writeFile(wb, fileName);
}

export function buildFullWorkbookBlob(
  state: AppState,
  activeKelas: KelasLevel,
  activeRombelLetter: RombelLetter
): { blob: Blob; fileName: string } {
  const { wb, fileName } = buildFullWorkbook(state, activeKelas, activeRombelLetter);
  const out = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  return {
    blob: new Blob([out], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
    fileName,
  };
}
