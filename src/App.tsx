import { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { BankSoalView } from './components/BankSoalView';
import { BulkImportModal } from './components/BulkImportModal';
import { CatatanKeaktifanView } from './components/CatatanKeaktifanView';
import { DaftarHadirTable } from './components/DaftarHadirTable';
import { GoogleDriveView } from './components/GoogleDriveView';
import { HafalanSurahView } from './components/HafalanSurahView';
import { MateriLkpdView } from './components/MateriLkpdView';
import { PraktikShalatView } from './components/PraktikShalatView';
import { RekapNilaiTable } from './components/RekapNilaiTable';
import { SettingsModal } from './components/SettingsModal';
import { SidebarDashboard } from './components/SidebarDashboard';
import { TujuanPembelajaranView } from './components/TujuanPembelajaranView';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import { DEFAULT_SURAHS_BY_KELAS } from './data/kurikulumMerdekaTP';
import { useOnlineStatus } from './hooks/usePWA';
import { googleSignIn, initAuth, logout } from './services/googleAuth';
import {
  AppState,
  AppTab,
  AttendanceCode,
  AttendanceRow,
  ChapterLearningKit,
  ExamPackage,
  Gender,
  KeaktifanLevel,
  KelasLevel,
  RombelKey,
  RombelLetter,
  SchoolSettings,
  SemesterNumber,
  ToastMessage,
  TujuanPembelajaran,
} from './types/pai';
import {
  exportBankSoalExcel,
  exportFormatifSoalExcel,
  exportFullWorkbook,
  exportHadirExcel,
  exportHafalanExcel,
  exportKeaktifanExcel,
  exportMateriLkpdExcel,
  exportNilaiExcel,
  exportShalatExcel,
  exportTPExcel,
} from './utils/excelExport';
import {
  createDefaultBabMeta,
  createDefaultMonthMeta,
  createEmptyAttendanceRow,
  createEmptyChapterScores,
  createEmptyKeaktifanRecord,
  createEmptyRombelStudents,
  createInitialAppState,
  downloadJSONBackup,
  loadAppState,
  normalizeAppState,
  saveAppState,
} from './utils/storage';

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<AppTab>('nilai');
  const [activeKelas, setActiveKelas] = useState<KelasLevel>(1);
  const [activeRombel, setActiveRombel] = useState<RombelLetter>('A');
  const [activeSemester, setActiveSemester] = useState<SemesterNumber>(1);
  const [tpKelasFilter, setTpKelasFilter] = useState<'Semua' | KelasLevel>('Semua');
  const [bankSoalMode, setBankSoalMode] = useState<'sas' | 'formatif'>('sas');

  const isOnline = useOnlineStatus();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Google Drive Auth state (access token kept in memory only)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [driveToken, setDriveToken] = useState<string | null>(null);
  const [driveUser, setDriveUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const pushToast = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setDriveUser(signedInUser);
        setDriveToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setDriveUser(null);
        setDriveToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const handleDriveSignIn = useCallback(async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setDriveToken(result.accessToken);
        setDriveUser(result.user);
        setNeedsAuth(false);
        setActiveTab('drive');
        pushToast(`Terhubung ke Google Drive (${result.user.email || 'Google'})`);
      }
    } catch {
      setAuthNotice('Masuk Google dibatalkan atau pop-up diblokir. Izinkan pop-up lalu coba lagi.');
      pushToast('Gagal masuk ke Google Drive', 'error');
    } finally {
      setIsLoggingIn(false);
    }
  }, [pushToast]);

  const handleDriveSignOut = useCallback(async () => {
    await logout();
    setDriveUser(null);
    setDriveToken(null);
    setNeedsAuth(true);
    pushToast('Keluar dari akun Google Drive', 'info');
  }, [pushToast]);

  const handleDriveAuthExpired = useCallback(() => {
    setDriveToken(null);
    setNeedsAuth(true);
    setAuthNotice('Sesi Google Drive telah berakhir. Silakan masuk kembali.');
  }, []);

  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  const activeKey = `${activeKelas}${activeRombel}` as RombelKey;
  const activeStudents = appState.rombels[activeKey];
  const activeMonthMeta = appState.monthMeta?.[activeKey] || createDefaultMonthMeta();
  const activeSurahs =
    appState.customSurahs[activeKelas]?.[activeSemester] ||
    DEFAULT_SURAHS_BY_KELAS[activeKelas][activeSemester];

  const namedStudentCount = useMemo(
    () => activeStudents.filter((s) => s.name.trim() !== '').length,
    [activeStudents]
  );

  const handleUpdateIdentity = useCallback(
    (no: number, field: 'name' | 'gender', value: string) => {
      setAppState((prev) => {
        const list = prev.rombels[activeKey];
        const nextList = list.map((s) => {
          if (s.no !== no) return s;
          if (field === 'name') return { ...s, name: value };
          return { ...s, gender: (value === 'L' || value === 'P' ? value : '') as Gender };
        });
        return {
          ...prev,
          rombels: {
            ...prev.rombels,
            [activeKey]: nextList,
          },
        };
      });
    },
    [activeKey]
  );

  const handleUpdateScore = useCallback(
    (
      no: number,
      month: string,
      target: 'p0' | 'p1' | 'p2' | 'p3' | 'p4' | 'formatif',
      value: number | null
    ) => {
      setAppState((prev) => {
        const list = prev.rombels[activeKey];
        const nextList = list.map((s) => {
          if (s.no !== no) return s;
          const curMonthScores = s.monthlyScores?.[month] || createEmptyChapterScores();
          let nextMonthScores = curMonthScores;
          if (target === 'formatif') {
            nextMonthScores = { ...curMonthScores, formatif: value };
          } else {
            const pIndex = Number(target.slice(1));
            const nextP = [...curMonthScores.p] as [
              number | null,
              number | null,
              number | null,
              number | null,
              number | null,
            ];
            nextP[pIndex] = value;
            nextMonthScores = { ...curMonthScores, p: nextP };
          }
          return {
            ...s,
            monthlyScores: {
              ...(s.monthlyScores || {}),
              [month]: nextMonthScores,
            },
          };
        });

        return {
          ...prev,
          rombels: {
            ...prev.rombels,
            [activeKey]: nextList,
          },
        };
      });
    },
    [activeKey]
  );

  const handleUpdateSAS = useCallback(
    (no: number, semester: SemesterNumber, value: number | null) => {
      setAppState((prev) => {
        const list = prev.rombels[activeKey];
        const nextList = list.map((s) => {
          if (s.no !== no) return s;
          return semester === 1 ? { ...s, sas1: value } : { ...s, sas2: value };
        });
        return {
          ...prev,
          rombels: {
            ...prev.rombels,
            [activeKey]: nextList,
          },
        };
      });
    },
    [activeKey]
  );

  const handleUpdateMonthDate = useCallback(
    (month: string, pIdx: number, dateStr: string) => {
      setAppState((prev) => {
        const curRombelMeta = prev.monthMeta?.[activeKey] || createDefaultMonthMeta();
        const curMonth = curRombelMeta[month] || {
          dates: ['', '', '', '', ''] as [string, string, string, string, string],
        };
        const nextDates = [...curMonth.dates] as [string, string, string, string, string];
        nextDates[pIdx] = dateStr;
        return {
          ...prev,
          monthMeta: {
            ...(prev.monthMeta || {}),
            [activeKey]: {
              ...curRombelMeta,
              [month]: {
                ...curMonth,
                dates: nextDates,
              },
            },
          },
        };
      });
    },
    [activeKey]
  );

  const handleUpdateAttendance = useCallback(
    (no: number, month: string, pIdx: number, code: AttendanceCode) => {
      setAppState((prev) => {
        const list = prev.rombels[activeKey];
        const nextList = list.map((s) => {
          if (s.no !== no) return s;
          const curRow = s.monthlyAttendance?.[month] || createEmptyAttendanceRow();
          const nextRow = [...curRow] as AttendanceRow;
          nextRow[pIdx] = code;
          return {
            ...s,
            monthlyAttendance: {
              ...(s.monthlyAttendance || {}),
              [month]: nextRow,
            },
          };
        });

        return {
          ...prev,
          rombels: {
            ...prev.rombels,
            [activeKey]: nextList,
          },
        };
      });
    },
    [activeKey]
  );

  const handleMarkAllPresent = useCallback(
    (month: string, pIdx: number) => {
      const hasNamed = activeStudents.some((s) => s.name.trim() !== '');
      let count = 0;

      setAppState((prev) => {
        const list = prev.rombels[activeKey];
        const nextList = list.map((s) => {
          if (hasNamed && s.name.trim() === '') return s;
          const curRow = s.monthlyAttendance?.[month] || createEmptyAttendanceRow();
          const nextRow = [...curRow] as AttendanceRow;
          nextRow[pIdx] = 'H';
          count++;
          return {
            ...s,
            monthlyAttendance: {
              ...(s.monthlyAttendance || {}),
              [month]: nextRow,
            },
          };
        });

        return {
          ...prev,
          rombels: {
            ...prev.rombels,
            [activeKey]: nextList,
          },
        };
      });

      pushToast(
        `${hasNamed ? count : 30} siswa ditandai Hadir (${month} P${pIdx + 1})`,
        'info'
      );
    },
    [activeKey, activeStudents, pushToast]
  );

  const handleUpdateHafalanScore = useCallback(
    (no: number, surah: string, value: number | null) => {
      setAppState((prev) => {
        const list = prev.rombels[activeKey];
        const nextList = list.map((s) => {
          if (s.no !== no) return s;
          return {
            ...s,
            hafalan: {
              ...s.hafalan,
              [activeSemester]: {
                ...(s.hafalan?.[activeSemester] || {}),
                [surah]: value,
              },
            },
          };
        });
        return {
          ...prev,
          rombels: {
            ...prev.rombels,
            [activeKey]: nextList,
          },
        };
      });
    },
    [activeKey, activeSemester]
  );

  const handleUpdateHafalanNote = useCallback(
    (no: number, note: string) => {
      setAppState((prev) => {
        const list = prev.rombels[activeKey];
        const nextList = list.map((s) => {
          if (s.no !== no) return s;
          return {
            ...s,
            hafalanNotes: {
              ...s.hafalanNotes,
              [activeSemester]: note,
            },
          };
        });
        return {
          ...prev,
          rombels: {
            ...prev.rombels,
            [activeKey]: nextList,
          },
        };
      });
    },
    [activeKey, activeSemester]
  );

  const handleAddSurah = useCallback(
    (surahName: string) => {
      setAppState((prev) => {
        const curList = prev.customSurahs[activeKelas]?.[activeSemester] || [];
        if (curList.some((s) => s.toLowerCase() === surahName.toLowerCase())) {
          return prev;
        }
        return {
          ...prev,
          customSurahs: {
            ...prev.customSurahs,
            [activeKelas]: {
              ...prev.customSurahs[activeKelas],
              [activeSemester]: [...curList, surahName],
            },
          },
        };
      });
      pushToast(`Surah ${surahName} ditambahkan`);
    },
    [activeKelas, activeSemester, pushToast]
  );

  const handleRemoveSurah = useCallback(
    (surahName: string) => {
      setAppState((prev) => {
        const curList = prev.customSurahs[activeKelas]?.[activeSemester] || [];
        return {
          ...prev,
          customSurahs: {
            ...prev.customSurahs,
            [activeKelas]: {
              ...prev.customSurahs[activeKelas],
              [activeSemester]: curList.filter((s) => s !== surahName),
            },
          },
        };
      });
      pushToast(`Kolom surah ${surahName} dihapus`, 'info');
    },
    [activeKelas, activeSemester, pushToast]
  );

  const handleUpdateShalatScore = useCallback(
    (no: number, aspectIdx: number, value: number | null) => {
      setAppState((prev) => {
        const list = prev.rombels[activeKey];
        const nextList = list.map((s) => {
          if (s.no !== no) return s;
          const curArr = s.shalat?.[activeSemester] || [null, null, null, null, null];
          const nextArr = [...curArr] as [
            number | null,
            number | null,
            number | null,
            number | null,
            number | null,
          ];
          nextArr[aspectIdx] = value;
          return {
            ...s,
            shalat: {
              ...s.shalat,
              [activeSemester]: nextArr,
            },
          };
        });
        return {
          ...prev,
          rombels: {
            ...prev.rombels,
            [activeKey]: nextList,
          },
        };
      });
    },
    [activeKey, activeSemester]
  );

  const handleUpdateShalatNote = useCallback(
    (no: number, note: string) => {
      setAppState((prev) => {
        const list = prev.rombels[activeKey];
        const nextList = list.map((s) => {
          if (s.no !== no) return s;
          return {
            ...s,
            shalatNotes: {
              ...s.shalatNotes,
              [activeSemester]: note,
            },
          };
        });
        return {
          ...prev,
          rombels: {
            ...prev.rombels,
            [activeKey]: nextList,
          },
        };
      });
    },
    [activeKey, activeSemester]
  );

  const handleUpdateKeaktifanField = useCallback(
    (no: number, field: 'level' | 'date' | 'note', value: string) => {
      setAppState((prev) => {
        const list = prev.rombels[activeKey];
        const nextList = list.map((s) => {
          if (s.no !== no) return s;
          const curRec = s.keaktifan?.[activeSemester] || createEmptyKeaktifanRecord();
          return {
            ...s,
            keaktifan: {
              ...s.keaktifan,
              [activeSemester]: {
                ...curRec,
                [field]: field === 'level' ? (value as KeaktifanLevel) : value,
              },
            },
          };
        });
        return {
          ...prev,
          rombels: {
            ...prev.rombels,
            [activeKey]: nextList,
          },
        };
      });
    },
    [activeKey, activeSemester]
  );

  const handleSetAllKeaktifanDateToday = useCallback(() => {
    const today = new Date().toISOString().slice(0, 10);
    setAppState((prev) => {
      const list = prev.rombels[activeKey];
      const hasNamed = list.some((s) => s.name.trim() !== '');
      const nextList = list.map((s) => {
        if (hasNamed && s.name.trim() === '') return s;
        const curRec = s.keaktifan?.[activeSemester] || createEmptyKeaktifanRecord();
        return {
          ...s,
          keaktifan: {
            ...s.keaktifan,
            [activeSemester]: {
              ...curRec,
              date: today,
            },
          },
        };
      });
      return {
        ...prev,
        rombels: {
          ...prev.rombels,
          [activeKey]: nextList,
        },
      };
    });
    pushToast(`Tanggal hari ini (${today}) diterapkan pada Kelas ${activeKey}`, 'info');
  }, [activeKey, activeSemester, pushToast]);

  const handleBulkImport = useCallback(
    (entries: Array<{ name: string; gender: Gender }>, mode: 'replace' | 'fill-empty') => {
      setAppState((prev) => {
        const list = [...prev.rombels[activeKey]];
        if (mode === 'replace') {
          entries.forEach((entry, idx) => {
            if (idx < 30) {
              list[idx] = {
                ...list[idx],
                name: entry.name,
                gender: entry.gender || list[idx].gender,
              };
            }
          });
        } else {
          let cursor = 0;
          for (let i = 0; i < 30 && cursor < entries.length; i++) {
            if (list[i].name.trim() === '') {
              list[i] = {
                ...list[i],
                name: entries[cursor].name,
                gender: entries[cursor].gender || list[i].gender,
              };
              cursor++;
            }
          }
        }
        return {
          ...prev,
          rombels: {
            ...prev.rombels,
            [activeKey]: list,
          },
        };
      });
      pushToast(`Berhasil mengimpor ${entries.length} siswa ke Kelas ${activeKey}`);
    },
    [activeKey, pushToast]
  );

  const handleSaveSettings = useCallback(
    (next: SchoolSettings) => {
      setAppState((prev) => ({ ...prev, settings: next }));
      pushToast('Identitas guru & pengaturan sekolah disimpan');
    },
    [pushToast]
  );

  const handleBackupJSON = useCallback(() => {
    downloadJSONBackup(appState);
    pushToast('File ekspor cadangan JSON berhasil diunduh');
  }, [appState, pushToast]);

  const handleRestoreJSON = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const normalized = normalizeAppState(parsed);
          setAppState(normalized);
          pushToast('Seluruh data berhasil diimpor dari file JSON');
        } catch {
          pushToast('Format file JSON tidak valid', 'error');
        }
      };
      reader.readAsText(file);
    },
    [pushToast]
  );

  const handleResetRombel = useCallback(() => {
    setAppState((prev) => ({
      ...prev,
      rombels: {
        ...prev.rombels,
        [activeKey]: createEmptyRombelStudents(),
      },
      babMeta: {
        ...prev.babMeta,
        [activeKey]: createDefaultBabMeta(),
      },
      monthMeta: {
        ...(prev.monthMeta || {}),
        [activeKey]: createDefaultMonthMeta(),
      },
    }));
    pushToast(`Data Kelas ${activeKey} telah dikosongkan`, 'info');
  }, [activeKey, pushToast]);

  const handleResetAll = useCallback(() => {
    setAppState(createInitialAppState());
    pushToast('Seluruh data aplikasi dikembalikan ke awal', 'info');
  }, [pushToast]);

  const handleAddTP = useCallback(
    (item: Omit<TujuanPembelajaran, 'id'>) => {
      const newTP: TujuanPembelajaran = {
        ...item,
        id: `tp-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      setAppState((prev) => ({
        ...prev,
        tpList: [...prev.tpList, newTP],
      }));
      pushToast(`TP ${item.kodeTp} berhasil ditambahkan`);
    },
    [pushToast]
  );

  const handleUpdateTP = useCallback(
    (item: TujuanPembelajaran) => {
      setAppState((prev) => ({
        ...prev,
        tpList: prev.tpList.map((tp) => (tp.id === item.id ? item : tp)),
      }));
      pushToast(`TP ${item.kodeTp} berhasil diperbarui`);
    },
    [pushToast]
  );

  const handleDeleteTP = useCallback(
    (id: string) => {
      setAppState((prev) => ({
        ...prev,
        tpList: prev.tpList.filter((tp) => tp.id !== id),
      }));
      pushToast('Tujuan Pembelajaran berhasil dihapus', 'info');
    },
    [pushToast]
  );

  const handleSaveLearningKit = useCallback(
    (kitKey: string, kit: ChapterLearningKit, notifyMessage?: string) => {
      setAppState((prev) => ({
        ...prev,
        learningKits: {
          ...(prev.learningKits || {}),
          [kitKey]: kit,
        },
      }));
      if (notifyMessage) {
        pushToast(notifyMessage);
      }
    },
    [pushToast]
  );

  const handleSaveExamPackage = useCallback(
    (pkgKey: string, pkg: ExamPackage, notifyMessage?: string) => {
      setAppState((prev) => ({
        ...prev,
        bankSoal: {
          ...(prev.bankSoal || {}),
          [pkgKey]: pkg,
        },
      }));
      if (notifyMessage) {
        pushToast(notifyMessage);
      }
    },
    [pushToast]
  );

  const handleSaveFormatifPackage = useCallback(
    (pkgKey: string, pkg: ExamPackage, notifyMessage?: string) => {
      setAppState((prev) => ({
        ...prev,
        formatifSoal: {
          ...(prev.formatifSoal || {}),
          [pkgKey]: pkg,
        },
      }));
      if (notifyMessage) {
        pushToast(notifyMessage);
      }
    },
    [pushToast]
  );

  const handleExportCurrentTab = useCallback(() => {
    if (activeTab === 'nilai') {
      exportNilaiExcel(appState, activeKelas, activeRombel, activeSemester);
      pushToast(`Rekap Nilai ${activeKey} Semester ${activeSemester} (.xlsx) diunduh`);
    } else if (activeTab === 'hadir') {
      exportHadirExcel(appState, activeKelas, activeRombel, activeSemester);
      pushToast(`Daftar Hadir ${activeKey} Semester ${activeSemester} (.xlsx) diunduh`);
    } else if (activeTab === 'hafalan') {
      exportHafalanExcel(appState, activeKelas, activeRombel, activeSemester);
      pushToast(`Hafalan Surah ${activeKey} Semester ${activeSemester} (.xlsx) diunduh`);
    } else if (activeTab === 'shalat') {
      exportShalatExcel(appState, activeKelas, activeRombel, activeSemester);
      pushToast(`Praktik Shalat ${activeKey} Semester ${activeSemester} (.xlsx) diunduh`);
    } else if (activeTab === 'keaktifan') {
      exportKeaktifanExcel(appState, activeKelas, activeRombel, activeSemester);
      pushToast(`Catatan Keaktifan ${activeKey} Semester ${activeSemester} (.xlsx) diunduh`);
    } else if (activeTab === 'materi') {
      exportMateriLkpdExcel(appState, activeKelas, activeSemester);
      pushToast(`Materi & LKPD Kelas ${activeKelas} Semester ${activeSemester} (.xlsx) diunduh`);
    } else if (activeTab === 'soal') {
      if (bankSoalMode === 'formatif') {
        exportFormatifSoalExcel(appState, activeKelas, activeSemester);
        pushToast(`Bank Soal Formatif Bab Kelas ${activeKelas} Semester ${activeSemester} (.xlsx) diunduh`);
      } else {
        exportBankSoalExcel(appState, activeKelas, activeSemester);
        pushToast(`Bank Soal SAS Kelas ${activeKelas} Semester ${activeSemester} (.xlsx) diunduh`);
      }
    } else if (activeTab === 'tp') {
      exportTPExcel(appState, tpKelasFilter);
      pushToast('Tujuan Pembelajaran (.xlsx) berhasil diunduh');
    } else {
      exportFullWorkbook(appState, activeKelas, activeRombel);
      pushToast('Workbook Lengkap Administrasi PAI (.xlsx) diunduh');
    }
  }, [
    activeTab,
    bankSoalMode,
    appState,
    activeKelas,
    activeRombel,
    activeSemester,
    activeKey,
    tpKelasFilter,
    pushToast,
  ]);

  const handleExportFull = useCallback(() => {
    exportFullWorkbook(appState, activeKelas, activeRombel);
    pushToast('Workbook Lengkap Administrasi PAI (.xlsx) berhasil diunduh');
  }, [appState, activeKelas, activeRombel, pushToast]);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <SidebarDashboard
        activeTab={activeTab}
        settings={appState.settings}
        mobileOpen={mobileMenuOpen}
        driveUser={driveUser}
        needsDriveAuth={needsAuth}
        isDriveSigningIn={isLoggingIn}
        onDriveSignIn={handleDriveSignIn}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onTabChange={setActiveTab}
        onOpenSettings={() => setSettingsOpen(true)}
        onExportFull={handleExportFull}
        onBackupJSON={handleBackupJSON}
        onImportJSON={handleRestoreJSON}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <WorkspaceToolbar
          activeTab={activeTab}
          settings={appState.settings}
          activeKelas={activeKelas}
          activeRombel={activeRombel}
          activeSemester={activeSemester}
          namedStudentCount={namedStudentCount}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSelectKelas={setActiveKelas}
          onSelectRombel={setActiveRombel}
          onSelectSemester={setActiveSemester}
          onOpenBulkImport={() => setBulkImportOpen(true)}
          onExportCurrentTab={handleExportCurrentTab}
        />

        <main className="flex-1 px-4 sm:px-6 py-4">
          {activeTab === 'nilai' && (
            <RekapNilaiTable
              students={activeStudents}
              monthMeta={activeMonthMeta}
              kelas={activeKelas}
              rombel={activeRombel}
              semester={activeSemester}
              kktp={appState.settings.kktp}
              onUpdateIdentity={handleUpdateIdentity}
              onUpdateScore={handleUpdateScore}
              onUpdateSAS={handleUpdateSAS}
              onUpdateMonthDate={handleUpdateMonthDate}
            />
          )}

          {activeTab === 'hadir' && (
            <DaftarHadirTable
              students={activeStudents}
              monthMeta={activeMonthMeta}
              kelas={activeKelas}
              rombel={activeRombel}
              semester={activeSemester}
              onUpdateIdentity={handleUpdateIdentity}
              onUpdateAttendance={handleUpdateAttendance}
              onMarkAllPresent={handleMarkAllPresent}
              onUpdateMonthDate={handleUpdateMonthDate}
            />
          )}

          {activeTab === 'hafalan' && (
            <HafalanSurahView
              students={activeStudents}
              surahs={activeSurahs}
              kelas={activeKelas}
              rombel={activeRombel}
              semester={activeSemester}
              kktp={appState.settings.kktp}
              onUpdateIdentity={handleUpdateIdentity}
              onUpdateHafalanScore={handleUpdateHafalanScore}
              onUpdateHafalanNote={handleUpdateHafalanNote}
              onAddSurah={handleAddSurah}
              onRemoveSurah={handleRemoveSurah}
            />
          )}

          {activeTab === 'shalat' && (
            <PraktikShalatView
              students={activeStudents}
              kelas={activeKelas}
              rombel={activeRombel}
              semester={activeSemester}
              kktp={appState.settings.kktp}
              onUpdateIdentity={handleUpdateIdentity}
              onUpdateShalatScore={handleUpdateShalatScore}
              onUpdateShalatNote={handleUpdateShalatNote}
            />
          )}

          {activeTab === 'keaktifan' && (
            <CatatanKeaktifanView
              students={activeStudents}
              kelas={activeKelas}
              rombel={activeRombel}
              semester={activeSemester}
              onSelectKelas={setActiveKelas}
              onSelectRombel={setActiveRombel}
              onUpdateIdentity={handleUpdateIdentity}
              onUpdateKeaktifanField={handleUpdateKeaktifanField}
              onSetAllKeaktifanDateToday={handleSetAllKeaktifanDateToday}
            />
          )}

          {activeTab === 'materi' && (
            <MateriLkpdView
              kelas={activeKelas}
              rombel={activeRombel}
              semester={activeSemester}
              settings={appState.settings}
              tpList={appState.tpList}
              learningKits={appState.learningKits || {}}
              onSaveKit={handleSaveLearningKit}
            />
          )}

          {activeTab === 'soal' && (
            <BankSoalView
              kelas={activeKelas}
              semester={activeSemester}
              examMode={bankSoalMode}
              settings={appState.settings}
              tpList={appState.tpList}
              bankSoal={appState.bankSoal || {}}
              formatifSoal={appState.formatifSoal || {}}
              onChangeExamMode={setBankSoalMode}
              onSelectKelas={setActiveKelas}
              onSaveSasPackage={handleSaveExamPackage}
              onSaveFormatifPackage={handleSaveFormatifPackage}
            />
          )}

          {activeTab === 'tp' && (
            <TujuanPembelajaranView
              tpList={appState.tpList}
              kelasFilter={tpKelasFilter}
              onChangeKelasFilter={setTpKelasFilter}
              onAddTP={handleAddTP}
              onUpdateTP={handleUpdateTP}
              onDeleteTP={handleDeleteTP}
            />
          )}

          {activeTab === 'drive' && (
            <GoogleDriveView
              isCheckingAuth={isCheckingAuth}
              needsAuth={needsAuth}
              isLoggingIn={isLoggingIn}
              authNotice={authNotice}
              user={driveUser}
              accessToken={driveToken}
              appState={appState}
              activeKelas={activeKelas}
              activeRombel={activeRombel}
              onSignIn={handleDriveSignIn}
              onSignOut={handleDriveSignOut}
              onAuthExpired={handleDriveAuthExpired}
              onRestoreState={setAppState}
              onToast={pushToast}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <SettingsModal
        key={settingsOpen ? 'open' : 'closed'}
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={appState.settings}
        activeKelas={activeKelas}
        activeRombel={activeRombel}
        onSaveSettings={handleSaveSettings}
        onBackupJSON={handleBackupJSON}
        onRestoreJSON={handleRestoreJSON}
        onResetRombel={handleResetRombel}
        onResetAll={handleResetAll}
      />

      <BulkImportModal
        isOpen={bulkImportOpen}
        onClose={() => setBulkImportOpen(false)}
        activeKelas={activeKelas}
        activeRombel={activeRombel}
        onApplyImport={handleBulkImport}
      />

      {/* Non-blocking Offline Indicator */}
      {!isOnline && (
        <div
          className="no-print fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg border border-amber-500"
          role="status"
        >
          <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
          <span>Mode Offline — Data tersimpan otomatis di perangkat.</span>
        </div>
      )}

      {/* Non-blocking Toast Notifications */}
      {toasts.length > 0 && (
        <div
          className="no-print fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm"
          aria-live="polite"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg shadow-lg border text-xs font-medium ${
                toast.type === 'error'
                  ? 'bg-rose-950 text-white border-rose-800'
                  : toast.type === 'info'
                  ? 'bg-sky-950 text-white border-sky-800'
                  : 'bg-teal-900 text-white border-teal-700'
              }`}
            >
              {toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-300" />
              ) : toast.type === 'info' ? (
                <Info className="w-4 h-4 shrink-0 text-sky-300" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-teal-300" />
              )}
              <span>{toast.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
