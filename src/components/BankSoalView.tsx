import { useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileCheck2,
  FileDown,
  FileSpreadsheet,
  ListChecks,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import {
  OPTION_COUNT_BY_KELAS,
  REQUIRED_FORMATIF_COUNT,
  REQUIRED_SOAL_COUNT,
  generateDefaultExamPackage,
  generateDefaultFormatifPackage,
  getBankSoalKey,
  getFormatifSoalKey,
} from '../data/bankSoalGenerator';
import { CHAPTER_TITLES, KELAS_LIST, SEMESTER_BABS } from '../data/kurikulumMerdekaTP';
import {
  BankSoalItem,
  ExamPackage,
  KelasLevel,
  SchoolSettings,
  SemesterNumber,
  SoalDifficulty,
  TujuanPembelajaran,
} from '../types/pai';
import { downloadSoalDoc } from '../utils/soalDocExport';

interface BankSoalViewProps {
  kelas: KelasLevel;
  semester: SemesterNumber;
  examMode: 'sas' | 'formatif';
  settings: SchoolSettings;
  tpList: TujuanPembelajaran[];
  bankSoal: Record<string, ExamPackage>;
  formatifSoal: Record<string, ExamPackage>;
  onChangeExamMode: (mode: 'sas' | 'formatif') => void;
  onSelectKelas: (k: KelasLevel) => void;
  onSaveSasPackage: (key: string, pkg: ExamPackage, notifyMessage?: string) => void;
  onSaveFormatifPackage: (key: string, pkg: ExamPackage, notifyMessage?: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function BankSoalView({
  kelas,
  semester,
  examMode,
  settings,
  tpList,
  bankSoal,
  formatifSoal,
  onChangeExamMode,
  onSelectKelas,
  onSaveSasPackage,
  onSaveFormatifPackage,
}: BankSoalViewProps) {
  const babs = SEMESTER_BABS[semester];
  const [selectedFormatifBab, setSelectedFormatifBab] = useState<number>(babs[0]);
  const [subView, setSubView] = useState<'editor' | 'kisi' | 'preview'>('editor');
  const [babFilter, setBabFilter] = useState<'Semua' | number>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [includeAnswerKey, setIncludeAnswerKey] = useState(false);

  useEffect(() => {
    if (!babs.includes(selectedFormatifBab)) {
      setSelectedFormatifBab(babs[0]);
    }
  }, [babs, selectedFormatifBab]);

  const effectiveFormatifBab = babs.includes(selectedFormatifBab) ? selectedFormatifBab : babs[0];
  const pkgKey =
    examMode === 'sas'
      ? getBankSoalKey(kelas, semester)
      : getFormatifSoalKey(kelas, effectiveFormatifBab);

  const targetCount =
    examMode === 'sas' ? REQUIRED_SOAL_COUNT[kelas] : REQUIRED_FORMATIF_COUNT[kelas];
  const defaultOptCount = OPTION_COUNT_BY_KELAS[kelas];

  const activePkg: ExamPackage = useMemo(() => {
    if (examMode === 'sas') {
      return bankSoal[pkgKey] || generateDefaultExamPackage(kelas, semester, tpList);
    }
    return (
      formatifSoal[pkgKey] ||
      generateDefaultFormatifPackage(kelas, effectiveFormatifBab, tpList)
    );
  }, [examMode, bankSoal, formatifSoal, pkgKey, kelas, semester, effectiveFormatifBab, tpList]);

  const isSavedCustomized =
    examMode === 'sas'
      ? Boolean(bankSoal[pkgKey]?.updatedAt)
      : Boolean(formatifSoal[pkgKey]?.updatedAt);

  const saveCurrentPkg = (pkg: ExamPackage, notifyMessage?: string) => {
    if (examMode === 'sas') {
      onSaveSasPackage(pkgKey, pkg, notifyMessage);
    } else {
      onSaveFormatifPackage(pkgKey, pkg, notifyMessage);
    }
  };

  const updatePackage = (
    updater: (prev: ExamPackage) => ExamPackage,
    notifyMessage?: string
  ) => {
    const next = updater(activePkg);
    saveCurrentPkg(
      {
        ...next,
        updatedAt: new Date().toISOString(),
      },
      notifyMessage
    );
  };

  const handleRegenerateStandard = () => {
    const fresh =
      examMode === 'sas'
        ? generateDefaultExamPackage(kelas, semester, tpList)
        : generateDefaultFormatifPackage(kelas, effectiveFormatifBab, tpList);
    const label =
      examMode === 'sas'
        ? `Bank Soal SAS Kelas ${kelas} Semester ${semester} disusun ulang (${targetCount} nomor PG)`
        : `Bank Soal Formatif Bab ${effectiveFormatifBab} Kelas ${kelas} disusun ulang (${targetCount} nomor PG)`;
    saveCurrentPkg(
      {
        ...fresh,
        updatedAt: new Date().toISOString(),
      },
      label
    );
  };

  const handleExplicitSave = () => {
    const label =
      examMode === 'sas'
        ? `Bank Soal SAS Kelas ${kelas} Semester ${semester} (${activePkg.items.length} soal) tersimpan`
        : `Bank Soal Formatif Bab ${effectiveFormatifBab} Kelas ${kelas} (${activePkg.items.length} soal) tersimpan`;
    saveCurrentPkg(
      {
        ...activePkg,
        updatedAt: new Date().toISOString(),
      },
      label
    );
  };

  const handleUpdateItem = (id: string, patch: Partial<BankSoalItem>) => {
    updatePackage((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const handleAddItem = () => {
    const defaultBab =
      examMode === 'formatif'
        ? effectiveFormatifBab
        : babFilter === 'Semua'
        ? babs[0]
        : babFilter;
    const babTPs = tpList.filter((t) => t.kelas === kelas && t.bab === defaultBab);
    const newItem: BankSoalItem = {
      id: `${examMode}-${kelas}-${defaultBab}-${Date.now().toString(36)}`,
      bab: defaultBab,
      kodeTp: babTPs[0]?.kodeTp || `${kelas}.${defaultBab}.1`,
      difficulty: 'Sedang',
      question: '',
      options: Array.from({ length: defaultOptCount }, () => ''),
      correctIndex: 0,
      explanation: '',
    };
    updatePackage(
      (prev) => ({
        ...prev,
        items: [...prev.items, newItem],
      }),
      `Soal nomor ${activePkg.items.length + 1} ditambahkan`
    );
  };

  const handleDeleteItem = (id: string) => {
    updatePackage(
      (prev) => ({
        ...prev,
        items: prev.items.filter((item) => item.id !== id),
      }),
      'Soal dihapus dari paket bank soal'
    );
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activePkg.items
      .map((item, idx) => ({ item, number: idx + 1 }))
      .filter(({ item }) => {
        if (examMode === 'sas' && babFilter !== 'Semua' && item.bab !== babFilter) return false;
        if (q) {
          const hay = `${item.question} ${item.kodeTp} ${item.options.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [activePkg.items, examMode, babFilter, searchQuery]);

  const babDistribution = useMemo(() => {
    const map: Record<number, number> = {};
    for (const b of babs) map[b] = 0;
    for (const item of activePkg.items) {
      map[item.bab] = (map[item.bab] || 0) + 1;
    }
    return map;
  }, [activePkg.items, babs]);

  const tpDistribution = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of activePkg.items) {
      const k = item.kodeTp || 'Umum';
      map[k] = (map[k] || 0) + 1;
    }
    return map;
  }, [activePkg.items]);

  return (
    <div className="space-y-4">
      {/* Mode Switcher: Sumatif Akhir (SAS) vs Formatif Akhir Bab */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onChangeExamMode('sas');
              setBabFilter('Semua');
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              examMode === 'sas'
                ? 'bg-sky-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <FileCheck2 className="w-4 h-4" />
            <span>Sumatif Akhir Semester (SAS)</span>
            <span
              className={`px-1.5 py-0.5 text-[10px] rounded ${
                examMode === 'sas' ? 'bg-teal-600 text-white' : 'bg-white text-sky-900'
              }`}
            >
              10–40 PG
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeExamMode('formatif')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              examMode === 'formatif'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <BookOpenCheck className="w-4 h-4" />
            <span>Formatif Akhir Bab</span>
            <span
              className={`px-1.5 py-0.5 text-[10px] rounded ${
                examMode === 'formatif' ? 'bg-sky-950 text-teal-200' : 'bg-white text-teal-800'
              }`}
            >
              5–30 PG / Bab
            </span>
          </button>
        </div>

        <div className="text-[11px] text-slate-500">
          {examMode === 'sas'
            ? 'SAS: Kelas 1 (10), Kelas 2 (20), Kelas 3 (30), Kelas 4–6 (40)'
            : 'Formatif Bab: Kelas 1 (5), Kelas 2 (10), Kelas 3 (20), Kelas 4 (25), Kelas 5–6 (30)'}
        </div>
      </div>

      {/* Header & Kuota Jumlah Soal Per Kelas */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                {examMode === 'sas'
                  ? `Bank Soal Sumatif Akhir Semester ${semester} — Kelas ${kelas}`
                  : `Bank Soal Formatif Akhir Bab ${effectiveFormatifBab} — Kelas ${kelas} (Smt ${semester})`}
              </h2>
              <span
                className={`px-2 py-0.5 text-[11px] font-bold rounded ${
                  activePkg.items.length === targetCount
                    ? 'bg-teal-100 text-teal-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {activePkg.items.length} / {targetCount} Nomor PG
              </span>
              {isSavedCustomized && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[11px] font-medium text-emerald-700">
                  <CheckCircle2 className="w-3 h-3" />
                  Tersimpan
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {examMode === 'sas'
                ? 'Standar soal SAS: Kelas 1 (10 soal), Kelas 2 (20 soal), Kelas 3 (30 soal), Kelas 4–6 (40 soal).'
                : `Materi Bab ${effectiveFormatifBab}: ${
                    CHAPTER_TITLES[kelas][effectiveFormatifBab] || ''
                  } · Standar Formatif: Kelas 1 (5), Kelas 2 (10), Kelas 3 (20), Kelas 4 (25), Kelas 5–6 (30).`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExplicitSave}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Simpan Bank Soal
            </button>
            <button
              type="button"
              onClick={handleRegenerateStandard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors cursor-pointer"
              title={`Susun ulang menjadi tepat ${targetCount} nomor sesuai TP Kelas ${kelas}`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Standar {targetCount} Soal
            </button>
            <button
              type="button"
              onClick={() => downloadSoalDoc(activePkg, settings, includeAnswerKey)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              Unduh Naskah (.doc)
            </button>
            <button
              type="button"
              onClick={() => {
                setSubView('preview');
                setTimeout(() => window.print(), 120);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-sky-800 hover:bg-sky-900 rounded-lg transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak
            </button>
          </div>
        </div>

        {/* Kartu Cepat Kuota Kelas 1–6 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {KELAS_LIST.map((k) => {
            const req =
              examMode === 'sas' ? REQUIRED_SOAL_COUNT[k] : REQUIRED_FORMATIF_COUNT[k];
            const active = kelas === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => {
                  onSelectKelas(k);
                  setBabFilter('Semua');
                }}
                className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-900 text-white border-sky-900 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50'
                }`}
              >
                <div className="text-[11px] font-bold">Kelas {k}</div>
                <div
                  className={`text-[11px] font-mono-num ${
                    active ? 'text-teal-300' : 'text-sky-800 font-semibold'
                  }`}
                >
                  {req} Nomor PG
                </div>
              </button>
            );
          })}
        </div>

        {/* Pemilih Bab Khusus Mode Formatif Akhir Bab */}
        {examMode === 'formatif' && (
          <div className="pt-2 border-t border-slate-100">
            <div className="text-[11px] font-semibold text-slate-600 mb-2">
              Pilih Bab Formatif — Semester {semester} (Kelas {kelas}):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              {babs.map((bab) => {
                const key = getFormatifSoalKey(kelas, bab);
                const saved = Boolean(formatifSoal[key]?.updatedAt);
                const count = formatifSoal[key]?.items.length || REQUIRED_FORMATIF_COUNT[kelas];
                const active = effectiveFormatifBab === bab;
                return (
                  <button
                    key={bab}
                    type="button"
                    onClick={() => setSelectedFormatifBab(bab)}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-teal-50/70 hover:border-teal-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span
                        className={`text-[11px] font-bold ${
                          active ? 'text-teal-100' : 'text-teal-800'
                        }`}
                      >
                        Bab {bab} ({count} PG)
                      </span>
                      {saved && (
                        <span
                          className={`text-[10px] px-1.5 rounded font-medium ${
                            active
                              ? 'bg-teal-900 text-teal-100'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          Tersimpan
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] leading-snug line-clamp-2 opacity-95">
                      {CHAPTER_TITLES[kelas][bab]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Sub-Navigation + Filter */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setSubView('editor')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              subView === 'editor'
                ? 'bg-sky-900 text-white shadow-xs'
                : 'text-slate-700 hover:bg-white/80'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            Editor Bank Soal ({activePkg.items.length})
          </button>
          <button
            type="button"
            onClick={() => setSubView('kisi')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              subView === 'kisi'
                ? 'bg-sky-900 text-white shadow-xs'
                : 'text-slate-700 hover:bg-white/80'
            }`}
          >
            <ListChecks className="w-3.5 h-3.5" />
            Kisi-Kisi & Kunci Jawaban
          </button>
          <button
            type="button"
            onClick={() => setSubView('preview')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              subView === 'preview'
                ? 'bg-sky-900 text-white shadow-xs'
                : 'text-slate-700 hover:bg-white/80'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Pratinjau Naskah Ujian
          </button>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-700 font-medium bg-white border border-slate-200 rounded-lg px-3 py-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={includeAnswerKey}
            onChange={(e) => setIncludeAnswerKey(e.target.checked)}
            className="rounded border-slate-300 text-teal-600"
          />
          <span>Sertakan Kunci Jawaban (Saat Cetak / .doc)</span>
        </label>
      </div>

      {/* VIEW 1: EDITOR BANK SOAL */}
      {subView === 'editor' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5">
                <label htmlFor="exam-title" className="block font-medium text-slate-700 mb-1">
                  Judul Naskah Soal
                </label>
                <input
                  id="exam-title"
                  type="text"
                  value={activePkg.title}
                  onChange={(e) =>
                    updatePackage((prev) => ({ ...prev, title: e.target.value }))
                  }
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="exam-time" className="block font-medium text-slate-700 mb-1">
                  Alokasi Waktu
                </label>
                <input
                  id="exam-time"
                  type="text"
                  value={activePkg.timeAllocation}
                  onChange={(e) =>
                    updatePackage((prev) => ({ ...prev, timeAllocation: e.target.value }))
                  }
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                />
              </div>
              <div className="md:col-span-5">
                <label htmlFor="exam-inst" className="block font-medium text-slate-700 mb-1">
                  Petunjuk Pengerjaan
                </label>
                <input
                  id="exam-inst"
                  type="text"
                  value={activePkg.instructions.replace(/\n/g, ' | ')}
                  onChange={(e) =>
                    updatePackage((prev) => ({
                      ...prev,
                      instructions: e.target.value.replace(/\s*\|\s*/g, '\n'),
                    }))
                  }
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              {examMode === 'sas' ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setBabFilter('Semua')}
                    className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                      babFilter === 'Semua'
                        ? 'bg-sky-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Semua Bab ({activePkg.items.length})
                  </button>
                  {babs.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBabFilter(b)}
                      className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                        babFilter === b
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      Bab {b} ({babDistribution[b] || 0})
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-xs font-medium text-teal-800">
                  Menampilkan {activePkg.items.length} soal Formatif Akhir Bab{' '}
                  {effectiveFormatifBab} ({CHAPTER_TITLES[kelas][effectiveFormatifBab]})
                </div>
              )}

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari soal / TP..."
                    className="pl-8 pr-3 py-1.5 w-48 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:border-sky-600"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Soal
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {filteredItems.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500">
                Tidak ada soal yang cocok dengan filter saat ini.
              </div>
            ) : (
              filteredItems.map(({ item, number }) => {
                const itemBab = examMode === 'formatif' ? effectiveFormatifBab : item.bab;
                const babTPs = tpList.filter((t) => t.kelas === kelas && t.bab === itemBab);
                return (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2.5 py-1 font-mono-num font-bold bg-sky-950 text-white rounded-md">
                          Soal No. {number}
                        </span>

                        {examMode === 'sas' ? (
                          <select
                            value={item.bab}
                            onChange={(e) => {
                              const nextBab = Number(e.target.value);
                              const nextTPs = tpList.filter(
                                (t) => t.kelas === kelas && t.bab === nextBab
                              );
                              handleUpdateItem(item.id, {
                                bab: nextBab,
                                kodeTp: nextTPs[0]?.kodeTp || `${kelas}.${nextBab}.1`,
                              });
                            }}
                            aria-label={`Bab soal nomor ${number}`}
                            className="px-2 py-1 text-xs font-medium bg-slate-50 border border-slate-300 rounded-md cursor-pointer"
                          >
                            {babs.map((b) => (
                              <option key={b} value={b}>
                                Bab {b}: {(CHAPTER_TITLES[kelas][b] || '').slice(0, 28)}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-800 rounded-md">
                            Bab {effectiveFormatifBab}
                          </span>
                        )}

                        <select
                          value={item.kodeTp}
                          onChange={(e) =>
                            handleUpdateItem(item.id, { kodeTp: e.target.value })
                          }
                          aria-label={`Kode TP soal nomor ${number}`}
                          className="px-2 py-1 text-xs font-mono-num font-semibold text-sky-900 bg-sky-50 border border-sky-200 rounded-md cursor-pointer"
                        >
                          {babTPs.length > 0 ? (
                            babTPs.map((tp) => (
                              <option key={tp.id} value={tp.kodeTp}>
                                TP {tp.kodeTp}
                              </option>
                            ))
                          ) : (
                            <option value={item.kodeTp}>TP {item.kodeTp}</option>
                          )}
                        </select>

                        <select
                          value={item.difficulty}
                          onChange={(e) =>
                            handleUpdateItem(item.id, {
                              difficulty: e.target.value as SoalDifficulty,
                            })
                          }
                          aria-label={`Tingkat kesukaran soal nomor ${number}`}
                          className="px-2 py-1 text-xs bg-white border border-slate-300 rounded-md cursor-pointer"
                        >
                          <option value="Mudah">Mudah</option>
                          <option value="Sedang">Sedang</option>
                          <option value="Sukar">Sukar (HOTS)</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded">
                          Kunci: {OPTION_LETTERS[item.correctIndex] || 'A'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-md cursor-pointer"
                          title="Hapus soal ini"
                          aria-label={`Hapus soal nomor ${number}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <textarea
                      rows={2}
                      value={item.question}
                      onChange={(e) =>
                        handleUpdateItem(item.id, { question: e.target.value })
                      }
                      placeholder="Tuliskan pertanyaan pilihan ganda..."
                      className="w-full px-3 py-2 text-xs text-slate-900 bg-slate-50/60 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:border-sky-600"
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {item.options.map((opt, oIdx) => {
                        const isCorrect = item.correctIndex === oIdx;
                        const letter = OPTION_LETTERS[oIdx] || String(oIdx + 1);
                        return (
                          <div
                            key={oIdx}
                            className={`flex items-center gap-2 p-1.5 rounded-lg border ${
                              isCorrect
                                ? 'bg-emerald-50/70 border-emerald-400'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateItem(item.id, { correctIndex: oIdx })
                              }
                              title={`Jadikan ${letter} sebagai kunci jawaban`}
                              className={`w-7 h-7 rounded-md text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                                isCorrect
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-100 text-slate-700 hover:bg-sky-100'
                              }`}
                            >
                              {letter}
                            </button>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const nextOpts = [...item.options];
                                nextOpts[oIdx] = e.target.value;
                                handleUpdateItem(item.id, { options: nextOpts });
                              }}
                              placeholder={`Pilihan ${letter}...`}
                              className="flex-1 px-2 py-1 text-xs bg-transparent focus:outline-none"
                            />
                          </div>
                        );
                      })}
                    </div>

                    <input
                      type="text"
                      value={item.explanation}
                      onChange={(e) =>
                        handleUpdateItem(item.id, { explanation: e.target.value })
                      }
                      placeholder="Pembahasan / alasan kunci jawaban (opsional)..."
                      className="w-full px-3 py-1.5 text-[11px] text-slate-600 bg-sky-50/30 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:border-sky-600"
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: KISI-KISI & KUNCI JAWABAN */}
      {subView === 'kisi' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-teal-700" />
              <span className="font-semibold text-slate-800">
                {examMode === 'sas' ? 'Sebaran Soal per Bab:' : 'Sebaran Soal per Kode TP:'}
              </span>
              {examMode === 'sas'
                ? babs.map((b) => (
                    <span
                      key={b}
                      className="px-2.5 py-1 bg-sky-50 text-sky-900 border border-sky-200 rounded-md font-medium"
                    >
                      Bab {b}: <strong>{babDistribution[b] || 0}</strong> soal
                    </span>
                  ))
                : Object.entries(tpDistribution).map(([code, cnt]) => (
                    <span
                      key={code}
                      className="px-2.5 py-1 bg-teal-50 text-teal-900 border border-teal-200 rounded-md font-medium"
                    >
                      TP {code}: <strong>{cnt}</strong> soal
                    </span>
                  ))}
            </div>
            <span className="text-slate-500">
              Total: <strong className="text-slate-900">{activePkg.items.length} Nomor PG</strong>
            </span>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
            <div className="table-scroll overflow-auto max-h-[calc(100vh-300px)]">
              <table className="w-full border-collapse text-xs text-left">
                <thead className="sticky top-0 bg-sky-950 text-white">
                  <tr>
                    <th className="py-2.5 px-3 text-center w-12">No</th>
                    <th className="py-2.5 px-3 w-20">Bab</th>
                    <th className="py-2.5 px-3 w-24">Kode TP</th>
                    <th className="py-2.5 px-3 w-24">Level</th>
                    <th className="py-2.5 px-3 min-w-[200px]">Lingkup Materi</th>
                    <th className="py-2.5 px-3 min-w-[300px]">Cuplikan Soal</th>
                    <th className="py-2.5 px-3 text-center w-20">Kunci</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {activePkg.items.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-sky-50/40">
                      <td className="py-2 px-3 text-center font-mono-num text-slate-600">
                        {idx + 1}
                      </td>
                      <td className="py-2 px-3 font-medium text-sky-900 whitespace-nowrap">
                        Bab {item.bab}
                      </td>
                      <td className="py-2 px-3 font-mono-num font-semibold text-sky-800 whitespace-nowrap">
                        {item.kodeTp}
                      </td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                            item.difficulty === 'Sukar'
                              ? 'bg-amber-100 text-amber-800'
                              : item.difficulty === 'Sedang'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {item.difficulty}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-slate-700">
                        {CHAPTER_TITLES[kelas][item.bab] || `Bab ${item.bab}`}
                      </td>
                      <td className="py-2 px-3 text-slate-600 line-clamp-2">{item.question}</td>
                      <td className="py-2 px-3 text-center font-mono-num font-bold text-emerald-700">
                        {OPTION_LETTERS[item.correctIndex] || 'A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: PRATINJAU NASKAH CETAK */}
      {subView === 'preview' && (
        <div className="print-lkpd-sheet bg-white border border-slate-300 rounded-xl shadow-sm p-6 sm:p-8 max-w-4xl mx-auto text-slate-900 space-y-5">
          <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-sky-950">
            <div className="flex items-center gap-3">
              {settings.schoolLogo && (
                <img
                  src={settings.schoolLogo}
                  alt="Logo Sekolah"
                  className="w-12 h-12 object-contain"
                />
              )}
              <div>
                <div className="text-sm sm:text-base font-bold text-sky-950 uppercase">
                  {activePkg.title}
                </div>
                <div className="text-xs font-semibold text-slate-800">
                  {settings.schoolName || '[Isi Nama SD]'}
                </div>
                <div className="text-xs text-slate-600">
                  {settings.subjectName} · Tahun Pelajaran {settings.academicYear}
                </div>
              </div>
            </div>
            <div className="text-right text-xs text-slate-700 shrink-0">
              <div className="font-bold text-sky-900">
                Kelas {kelas} ·{' '}
                {examMode === 'formatif'
                  ? `Bab ${effectiveFormatifBab} (Smt ${semester})`
                  : `Semester ${semester}`}
              </div>
              <div>{activePkg.items.length} Soal Pilihan Ganda</div>
              <div>Waktu: {activePkg.timeAllocation}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="border border-slate-300 rounded px-3 py-2">
              <strong>Nama Peserta Didik:</strong> .....................................................
            </div>
            <div className="border border-slate-300 rounded px-3 py-2">
              <strong>Kelas / No. Absen:</strong> {kelas} ...... / ........
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
            <div className="font-bold text-slate-900 mb-1">Petunjuk Umum:</div>
            <div className="whitespace-pre-line text-slate-700 leading-relaxed">
              {activePkg.instructions}
            </div>
          </div>

          <div className="space-y-4">
            {activePkg.items.map((item, idx) => (
              <div key={item.id} className="text-xs space-y-1 break-inside-avoid">
                <div className="font-medium text-slate-900 whitespace-pre-line">
                  <strong className="mr-1.5">{idx + 1}.</strong>
                  {item.question}
                </div>
                <div className="pl-5 space-y-0.5 text-slate-800">
                  {item.options.map((opt, oIdx) => (
                    <div key={oIdx}>
                      <span className="font-semibold mr-1.5">
                        {OPTION_LETTERS[oIdx] || oIdx + 1}.
                      </span>
                      <span>{opt}</span>
                    </div>
                  ))}
                </div>
                {includeAnswerKey && (
                  <div className="pl-5 text-[11px] font-medium text-teal-800">
                    Kunci: {OPTION_LETTERS[item.correctIndex] || 'A'} · Bab {item.bab} (TP{' '}
                    {item.kodeTp})
                    {item.explanation ? ` — ${item.explanation}` : ''}
                  </div>
                )}
              </div>
            ))}
          </div>

          {includeAnswerKey && (
            <div className="pt-4 border-t-2 border-slate-200 space-y-2 break-inside-avoid">
              <div className="flex items-center gap-1.5 text-xs font-bold text-sky-950">
                <FileSpreadsheet className="w-4 h-4 text-teal-700" />
                <span>Ringkasan Kunci Jawaban ({activePkg.items.length} Nomor)</span>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 text-[11px] font-mono-num">
                {activePkg.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="border border-slate-300 rounded px-2 py-1 text-center bg-slate-50"
                  >
                    <span className="text-slate-500">{idx + 1}.</span>{' '}
                    <strong className="text-teal-800">
                      {OPTION_LETTERS[item.correctIndex] || 'A'}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 text-[10px] text-right text-slate-400">
            Guru PAI: {settings.teacherName || '-'} · Dibuat oleh SITTI MAHDALENA,S.Pd.Gr
          </div>
        </div>
      )}
    </div>
  );
}
