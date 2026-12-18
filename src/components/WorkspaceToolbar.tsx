import { ClipboardPaste, Download, Menu, Wifi, WifiOff } from 'lucide-react';
import { KELAS_LIST, ROMBEL_LIST } from '../data/kurikulumMerdekaTP';
import { useOfflineReady, useOnlineStatus } from '../hooks/usePWA';
import {
  AppTab,
  KelasLevel,
  RombelLetter,
  SchoolSettings,
  SemesterNumber,
} from '../types/pai';

interface WorkspaceToolbarProps {
  activeTab: AppTab;
  settings: SchoolSettings;
  activeKelas: KelasLevel;
  activeRombel: RombelLetter;
  activeSemester: SemesterNumber;
  namedStudentCount: number;
  onOpenMobileMenu: () => void;
  onSelectKelas: (k: KelasLevel) => void;
  onSelectRombel: (r: RombelLetter) => void;
  onSelectSemester: (s: SemesterNumber) => void;
  onOpenBulkImport: () => void;
  onExportCurrentTab: () => void;
}

const TAB_TITLES: Record<AppTab, string> = {
  nilai: 'Rekap Nilai Anak & SAS',
  hadir: 'Daftar Hadir Siswa',
  keaktifan: 'Catatan Keaktifan Siswa (Khusus Kelas 1)',
  hafalan: 'Praktik Hafalan Surah Pendek',
  shalat: 'Praktik Shalat',
  materi: 'Ringkasan Materi & LKPD (3 Pertemuan)',
  soal: 'Bank Soal Formatif Bab & Sumatif Akhir',
  tp: 'Tujuan Pembelajaran (TP) Kelas 1–6',
  drive: 'Sinkronisasi Google Drive',
};

export function WorkspaceToolbar({
  activeTab,
  settings,
  activeKelas,
  activeRombel,
  activeSemester,
  namedStudentCount,
  onOpenMobileMenu,
  onSelectKelas,
  onSelectRombel,
  onSelectSemester,
  onOpenBulkImport,
  onExportCurrentTab,
}: WorkspaceToolbarProps) {
  const isOnline = useOnlineStatus();
  const isOfflineReady = useOfflineReady();
  const showRombelControls = activeTab !== 'tp' && activeTab !== 'drive';

  return (
    <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-20">
      <div className="px-4 sm:px-6 py-3 space-y-2.5">
        {/* Top Row: Menu title + Online/Offline indicator + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="lg:hidden p-2 -ml-1 text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
              aria-label="Buka menu samping"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {TAB_TITLES[activeTab]}
              </h1>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                <span className="font-medium text-slate-700">
                  {settings.schoolName || '[Isi Nama SD]'}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>{settings.subjectName}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="tabular-nums">
                  KKTP <strong className="text-sky-900">{settings.kktp}</strong>
                </span>
                {showRombelControls && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="tabular-nums">
                      Kelas {activeKelas}
                      {activeRombel} ({namedStudentCount}/30 siswa)
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Live Online/Offline Indicator */}
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap ${
                isOnline
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-amber-50 border-amber-300 text-amber-800'
              }`}
              title={
                isOnline
                  ? 'Terhubung ke internet. Mode offline siap dan data tersimpan otomatis secara lokal.'
                  : 'Mode Offline aktif. Aplikasi tetap dapat digunakan penuh secara luring.'
              }
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isOnline ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
                }`}
              />
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span>
                {isOnline ? (isOfflineReady ? 'Online · Siap Offline' : 'Online') : 'Mode Offline'}
              </span>
            </div>

            {showRombelControls && activeTab !== 'materi' && activeTab !== 'soal' && (
              <button
                type="button"
                onClick={onOpenBulkImport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                <span>Impor Siswa</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExportCurrentTab}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-sky-800 hover:bg-sky-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Excel (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* Selector Strip for Kelas, Rombel, Semester */}
        {showRombelControls && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Kelas 1-6 */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Pilih Kelas">
                {KELAS_LIST.map((k) => {
                  const active = activeKelas === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => onSelectKelas(k)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-sky-900 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                      }`}
                    >
                      Kelas {k}
                    </button>
                  );
                })}
              </div>

              {/* Rombel A-D */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Pilih Rombel">
                {ROMBEL_LIST.map((r) => {
                  const active = activeRombel === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => onSelectRombel(r)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white text-sky-900 font-semibold shadow-xs border border-slate-200/70'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>

              {/* Semester 1 / 2 */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Pilih Semester">
                <button
                  type="button"
                  onClick={() => onSelectSemester(1)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeSemester === 1
                      ? 'bg-white text-sky-900 font-semibold shadow-xs border border-slate-200/70'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Semester 1 (Juli–Des)
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSemester(2)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeSemester === 2
                      ? 'bg-white text-sky-900 font-semibold shadow-xs border border-slate-200/70'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Semester 2 (Jan–Jun)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
