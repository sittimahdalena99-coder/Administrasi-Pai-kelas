import { useEffect, useMemo, useState } from 'react';
import {
  BookOpenText,
  CheckCircle2,
  ClipboardList,
  Eye,
  FileDown,
  FileText,
  Layers,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import { CHAPTER_TITLES, SEMESTER_BABS } from '../data/kurikulumMerdekaTP';
import {
  generateDefaultLearningKit,
  generateMeetingPlanFromTP,
  getBabTPs,
  getLearningKitKey,
} from '../data/materiLkpdGenerator';
import {
  ChapterLearningKit,
  KelasLevel,
  LkpdQuestionType,
  LkpdTaskItem,
  MeetingNumber,
  MeetingPlan,
  RombelLetter,
  SchoolSettings,
  SemesterNumber,
  TujuanPembelajaran,
} from '../types/pai';
import { downloadChapterAllMeetingsDoc, downloadMeetingLkpdDoc } from '../utils/lkpdDocExport';

interface MateriLkpdViewProps {
  kelas: KelasLevel;
  rombel: RombelLetter;
  semester: SemesterNumber;
  settings: SchoolSettings;
  tpList: TujuanPembelajaran[];
  learningKits: Record<string, ChapterLearningKit>;
  onSaveKit: (kitKey: string, kit: ChapterLearningKit, notifyMessage?: string) => void;
}

const TASK_TYPE_OPTIONS: Array<{ value: LkpdQuestionType; label: string }> = [
  { value: 'pilihan_ganda', label: 'Pilihan Ganda' },
  { value: 'isian', label: 'Isian / Uraian' },
  { value: 'praktik', label: 'Aktivitas Praktik' },
  { value: 'refleksi', label: 'Refleksi Sikap' },
];

export function MateriLkpdView({
  kelas,
  rombel,
  semester,
  settings,
  tpList,
  learningKits,
  onSaveKit,
}: MateriLkpdViewProps) {
  const babs = SEMESTER_BABS[semester];
  const [selectedBab, setSelectedBab] = useState<number>(babs[0]);
  const [activeMeetingView, setActiveMeetingView] = useState<MeetingNumber | 'all'>(1);
  const [lkpdMode, setLkpdMode] = useState<'edit' | 'preview'>('edit');
  const [includeAnswerKey, setIncludeAnswerKey] = useState(false);

  // Keep selectedBab synced when semester switches
  useEffect(() => {
    if (!babs.includes(selectedBab)) {
      setSelectedBab(babs[0]);
    }
  }, [babs, selectedBab]);

  const effectiveBab = babs.includes(selectedBab) ? selectedBab : babs[0];
  const kitKey = getLearningKitKey(kelas, effectiveBab);
  const babTPs = useMemo(
    () => getBabTPs(tpList, kelas, effectiveBab),
    [tpList, kelas, effectiveBab]
  );

  const activeKit: ChapterLearningKit = useMemo(() => {
    return (
      learningKits[kitKey] || generateDefaultLearningKit(kelas, effectiveBab, tpList)
    );
  }, [learningKits, kitKey, kelas, effectiveBab, tpList]);

  const isSavedCustomized = Boolean(learningKits[kitKey]?.updatedAt);

  const updateKit = (
    updater: (prevKit: ChapterLearningKit) => ChapterLearningKit,
    notifyMessage?: string
  ) => {
    const next = updater(activeKit);
    onSaveKit(
      kitKey,
      {
        ...next,
        updatedAt: new Date().toISOString(),
      },
      notifyMessage
    );
  };

  const updateMeeting = (
    meetingNum: MeetingNumber,
    updater: (m: MeetingPlan) => MeetingPlan
  ) => {
    updateKit((prev) => {
      const idx = meetingNum - 1;
      const nextMeetings = [...prev.meetings] as [MeetingPlan, MeetingPlan, MeetingPlan];
      nextMeetings[idx] = updater(nextMeetings[idx]);
      return { ...prev, meetings: nextMeetings };
    });
  };

  const handleToggleLinkedTP = (meetingNum: MeetingNumber, kodeTp: string) => {
    updateMeeting(meetingNum, (m) => {
      const exists = m.lkpd.linkedTpCodes.includes(kodeTp);
      const nextCodes = exists
        ? m.lkpd.linkedTpCodes.filter((c) => c !== kodeTp)
        : [...m.lkpd.linkedTpCodes, kodeTp];
      const matchedTPs = babTPs.filter((tp) => nextCodes.includes(tp.kodeTp));
      const nextTujuan =
        matchedTPs.length > 0
          ? matchedTPs.map((tp) => `• (${tp.kodeTp}) ${tp.deskripsi}`).join('\n')
          : m.lkpd.tujuanKegiatan;

      return {
        ...m,
        lkpd: {
          ...m.lkpd,
          linkedTpCodes: nextCodes,
          tujuanKegiatan: nextTujuan,
        },
      };
    });
  };

  const handleSyncTujuanFromTP = (meetingNum: MeetingNumber) => {
    updateMeeting(meetingNum, (m) => {
      const matchedTPs = babTPs.filter((tp) => m.lkpd.linkedTpCodes.includes(tp.kodeTp));
      const sourceTPs = matchedTPs.length > 0 ? matchedTPs : babTPs;
      return {
        ...m,
        lkpd: {
          ...m.lkpd,
          linkedTpCodes: sourceTPs.map((t) => t.kodeTp),
          tujuanKegiatan: sourceTPs.map((t) => `• (${t.kodeTp}) ${t.deskripsi}`).join('\n'),
        },
      };
    });
  };

  const handleRegenerateMeetingFromTP = (meetingNum: MeetingNumber) => {
    updateMeeting(meetingNum, (m) =>
      generateMeetingPlanFromTP(kelas, effectiveBab, meetingNum, babTPs, m.tanggal)
    );
    onSaveKit(
      kitKey,
      {
        ...activeKit,
        meetings: activeKit.meetings.map((m) =>
          m.pertemuan === meetingNum
            ? generateMeetingPlanFromTP(kelas, effectiveBab, meetingNum, babTPs, m.tanggal)
            : m
        ) as [MeetingPlan, MeetingPlan, MeetingPlan],
        updatedAt: new Date().toISOString(),
      },
      `Ringkasan & LKPD Pertemuan ${meetingNum} diperbarui sesuai TP Bab ${effectiveBab}`
    );
  };

  const handleRegenerateAll3Meetings = () => {
    const fresh = generateDefaultLearningKit(kelas, effectiveBab, tpList);
    onSaveKit(
      kitKey,
      {
        ...fresh,
        updatedAt: new Date().toISOString(),
      },
      `Materi 3 Pertemuan & LKPD Bab ${effectiveBab} dibuat ulang sesuai TP`
    );
  };

  const handleAddPoint = (meetingNum: MeetingNumber) => {
    updateMeeting(meetingNum, (m) => ({
      ...m,
      poinPenting: [...m.poinPenting, ''],
    }));
  };

  const handleUpdatePoint = (meetingNum: MeetingNumber, idx: number, value: string) => {
    updateMeeting(meetingNum, (m) => {
      const next = [...m.poinPenting];
      next[idx] = value;
      return { ...m, poinPenting: next };
    });
  };

  const handleRemovePoint = (meetingNum: MeetingNumber, idx: number) => {
    updateMeeting(meetingNum, (m) => ({
      ...m,
      poinPenting: m.poinPenting.filter((_, i) => i !== idx),
    }));
  };

  const handleAddTask = (meetingNum: MeetingNumber, type: LkpdQuestionType) => {
    const newTask: LkpdTaskItem = {
      id: `t-${meetingNum}-${Date.now().toString(36)}`,
      type,
      prompt: '',
      options: type === 'pilihan_ganda' ? ['A. ', 'B. ', 'C. '] : undefined,
      answerKey: '',
    };
    updateMeeting(meetingNum, (m) => ({
      ...m,
      lkpd: {
        ...m.lkpd,
        tasks: [...m.lkpd.tasks, newTask],
      },
    }));
  };

  const handleUpdateTask = (
    meetingNum: MeetingNumber,
    taskId: string,
    patch: Partial<LkpdTaskItem>
  ) => {
    updateMeeting(meetingNum, (m) => ({
      ...m,
      lkpd: {
        ...m.lkpd,
        tasks: m.lkpd.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)),
      },
    }));
  };

  const handleDeleteTask = (meetingNum: MeetingNumber, taskId: string) => {
    updateMeeting(meetingNum, (m) => ({
      ...m,
      lkpd: {
        ...m.lkpd,
        tasks: m.lkpd.tasks.filter((t) => t.id !== taskId),
      },
    }));
  };

  const handleExplicitSave = () => {
    onSaveKit(
      kitKey,
      {
        ...activeKit,
        updatedAt: new Date().toISOString(),
      },
      `Ringkasan materi 3 pertemuan & LKPD Bab ${effectiveBab} (Kelas ${kelas}) tersimpan`
    );
  };

  const currentMeeting =
    activeMeetingView === 'all'
      ? activeKit.meetings[0]
      : activeKit.meetings[activeMeetingView - 1];

  return (
    <div className="space-y-4">
      {/* Pemilih Bab (Semester 1 / 2) */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <BookOpenText className="w-4 h-4 text-sky-800" />
            <span>
              Pilih Bab — Kelas {kelas} (Semester {semester})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isSavedCustomized && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-medium text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Tersimpan di perangkat
              </span>
            )}
            <button
              type="button"
              onClick={handleExplicitSave}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Simpan 3 Pertemuan
            </button>
            <button
              type="button"
              onClick={() =>
                downloadChapterAllMeetingsDoc(
                  activeKit,
                  settings,
                  kelas,
                  rombel,
                  effectiveBab,
                  includeAnswerKey
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              Unduh Semua (.doc)
            </button>
          </div>
        </div>

        {/* 5 Bab Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {babs.map((bab) => {
            const title = CHAPTER_TITLES[kelas][bab] || `Bab ${bab}`;
            const k = getLearningKitKey(kelas, bab);
            const saved = Boolean(learningKits[k]?.updatedAt);
            const active = effectiveBab === bab;
            return (
              <button
                key={bab}
                type="button"
                onClick={() => setSelectedBab(bab)}
                className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-900 text-white border-sky-900 shadow-xs'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-sky-50/70 hover:border-sky-200'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 mb-0.5">
                  <span
                    className={`text-[11px] font-bold ${
                      active ? 'text-teal-300' : 'text-sky-800'
                    }`}
                  >
                    Bab {bab}
                  </span>
                  {saved && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                        active ? 'bg-teal-700 text-white' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      Tersimpan
                    </span>
                  )}
                </div>
                <div className="text-[11px] leading-snug line-clamp-2 opacity-95">{title}</div>
              </button>
            );
          })}
        </div>

        {/* Acuan Tujuan Pembelajaran (TP) pada Bab Terpilih */}
        <div className="bg-sky-50/70 border border-sky-200/80 rounded-lg p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold text-sky-950">
              Tujuan Pembelajaran (TP) Bab {effectiveBab}: {CHAPTER_TITLES[kelas][effectiveBab]}
            </span>
            <button
              type="button"
              onClick={handleRegenerateAll3Meetings}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-sky-900 bg-white hover:bg-sky-100 border border-sky-200 rounded-md transition-colors cursor-pointer"
              title="Buat ulang ringkasan & LKPD untuk 3 pertemuan berdasarkan daftar TP terbaru"
            >
              <RefreshCw className="w-3 h-3" />
              Buat Ulang 3 Pertemuan dari TP
            </button>
          </div>
          {babTPs.length === 0 ? (
            <p className="text-[11px] text-slate-600">
              Belum ada TP terdaftar untuk Bab {effectiveBab}. Tambahkan di menu{' '}
              <strong>Tujuan Pembelajaran</strong>.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {babTPs.map((tp) => (
                <div
                  key={tp.id}
                  className="bg-white border border-sky-100 rounded-md px-2.5 py-2 text-[11px] text-slate-700"
                >
                  <span className="font-mono-num font-bold text-sky-800 mr-1.5">{tp.kodeTp}</span>
                  <span>{tp.deskripsi}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tab Switcher: Pertemuan 1, Pertemuan 2, Pertemuan 3, Ringkasan 3 Pertemuan */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg">
          {([1, 2, 3] as MeetingNumber[]).map((num) => {
            const active = activeMeetingView === num;
            const m = activeKit.meetings[num - 1];
            return (
              <button
                key={num}
                type="button"
                onClick={() => setActiveMeetingView(num)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-sky-900 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white/80'
                }`}
              >
                <span>Pertemuan {num}</span>
                {m.lkpd.linkedTpCodes.length > 0 && (
                  <span
                    className={`text-[10px] font-mono-num px-1.5 py-0.2 rounded ${
                      active ? 'bg-teal-600 text-white' : 'bg-sky-100 text-sky-800'
                    }`}
                  >
                    {m.lkpd.linkedTpCodes[0]}
                  </span>
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setActiveMeetingView('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeMeetingView === 'all'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-white/80'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Ringkasan 3 Pertemuan</span>
          </button>
        </div>

        {activeMeetingView !== 'all' && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => setLkpdMode('edit')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  lkpdMode === 'edit' ? 'bg-white text-sky-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit Materi & LKPD
              </button>
              <button
                type="button"
                onClick={() => setLkpdMode('preview')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  lkpdMode === 'preview' ? 'bg-white text-sky-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Pratinjau Cetak LKPD
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                downloadMeetingLkpdDoc(
                  currentMeeting,
                  settings,
                  kelas,
                  rombel,
                  effectiveBab,
                  includeAnswerKey
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-900 bg-white hover:bg-sky-50 border border-slate-300 rounded-lg cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              Unduh LKPD (.doc)
            </button>

            <button
              type="button"
              onClick={() => {
                setLkpdMode('preview');
                setTimeout(() => window.print(), 120);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-sky-800 hover:bg-sky-900 rounded-lg cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak LKPD
            </button>
          </div>
        )}
      </div>

      {/* Mode 1: Ringkasan Semua 3 Pertemuan Sekaligus */}
      {activeMeetingView === 'all' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {activeKit.meetings.map((m) => (
            <div
              key={m.pertemuan}
              className="bg-white border border-slate-200 rounded-xl shadow-xs flex flex-col overflow-hidden"
            >
              <div className="px-4 py-3 bg-sky-950 text-white flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-teal-300">Pertemuan {m.pertemuan}</div>
                  <div className="text-[11px] text-sky-200">
                    {m.tanggal || 'Tanggal belum diisi'}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMeetingView(m.pertemuan);
                      setLkpdMode('edit');
                    }}
                    className="px-2.5 py-1 text-[11px] font-medium bg-sky-800 hover:bg-sky-700 rounded-md cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadMeetingLkpdDoc(
                        m,
                        settings,
                        kelas,
                        rombel,
                        effectiveBab,
                        includeAnswerKey
                      )
                    }
                    className="px-2.5 py-1 text-[11px] font-medium bg-teal-600 hover:bg-teal-500 rounded-md cursor-pointer"
                  >
                    .doc
                  </button>
                </div>
              </div>

              <div className="p-4 space-y-3 flex-1 text-xs">
                <div>
                  <div className="text-[11px] font-semibold text-slate-500 mb-0.5">
                    Judul Pertemuan
                  </div>
                  <div className="font-semibold text-slate-900">{m.judulPertemuan}</div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-500 mb-1">
                    TP Tertaut ({m.lkpd.linkedTpCodes.length})
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {m.lkpd.linkedTpCodes.length > 0 ? (
                      m.lkpd.linkedTpCodes.map((code) => (
                        <span
                          key={code}
                          className="px-2 py-0.5 text-[11px] font-mono-num font-semibold bg-sky-50 text-sky-800 border border-sky-200 rounded"
                        >
                          TP {code}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400">Belum ada TP ditautkan</span>
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-500 mb-1">
                    Ringkasan Materi
                  </div>
                  <p className="text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50 border border-slate-200/80 rounded-lg p-2.5">
                    {m.ringkasanMateri}
                  </p>
                </div>

                {m.poinPenting.length > 0 && (
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 mb-1">
                      Poin Penting
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700">
                      {m.poinPenting.map((pt, idx) => (
                        <li key={idx}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-teal-800 mb-1">
                    <span>LKPD ({m.lkpd.tasks.length} Tugas/Soal)</span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveMeetingView(m.pertemuan);
                        setLkpdMode('preview');
                      }}
                      className="text-sky-700 hover:underline cursor-pointer"
                    >
                      Lihat LKPD
                    </button>
                  </div>
                  <ol className="list-decimal pl-4 space-y-1 text-[11px] text-slate-600">
                    {m.lkpd.tasks.map((t) => (
                      <li key={t.id} className="line-clamp-2">
                        {t.prompt || '(Soal belum diisi)'}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Mode 2: Editor Pertemuan 1 / 2 / 3 */}
      {activeMeetingView !== 'all' && lkpdMode === 'edit' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Kolom Kiri: Ringkasan Materi Pertemuan */}
          <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden flex flex-col">
            <div className="px-4 py-3 bg-sky-950 text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-teal-300" />
                <h2 className="text-sm font-semibold">
                  Ringkasan Materi — Pertemuan {currentMeeting.pertemuan}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => handleRegenerateMeetingFromTP(currentMeeting.pertemuan)}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-sky-800 hover:bg-sky-700 text-sky-100 rounded-md cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Sinkron TP
              </button>
            </div>

            <div className="p-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="meeting-judul"
                    className="block font-medium text-slate-700 mb-1"
                  >
                    Judul / Topik Pertemuan
                  </label>
                  <input
                    id="meeting-judul"
                    type="text"
                    value={currentMeeting.judulPertemuan}
                    onChange={(e) =>
                      updateMeeting(currentMeeting.pertemuan, (m) => ({
                        ...m,
                        judulPertemuan: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="meeting-date"
                    className="block font-medium text-slate-700 mb-1"
                  >
                    Tanggal Pertemuan
                  </label>
                  <input
                    id="meeting-date"
                    type="date"
                    value={currentMeeting.tanggal}
                    onChange={(e) =>
                      updateMeeting(currentMeeting.pertemuan, (m) => ({
                        ...m,
                        tanggal: e.target.value,
                      }))
                    }
                    className="w-full px-2.5 py-2 font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                  />
                </div>
              </div>

              {/* Tautan TP untuk Pertemuan ini */}
              <div>
                <div className="font-medium text-slate-700 mb-1.5">
                  Pilih TP yang Dibahas pada Pertemuan {currentMeeting.pertemuan}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {babTPs.map((tp) => {
                    const checked = currentMeeting.lkpd.linkedTpCodes.includes(tp.kodeTp);
                    return (
                      <button
                        key={tp.id}
                        type="button"
                        onClick={() => handleToggleLinkedTP(currentMeeting.pertemuan, tp.kodeTp)}
                        className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors cursor-pointer ${
                          checked
                            ? 'bg-teal-600 text-white border-teal-600'
                            : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-sky-50'
                        }`}
                        title={tp.deskripsi}
                      >
                        {checked ? '✓ ' : '+ '}TP {tp.kodeTp}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Isi Ringkasan Materi */}
              <div>
                <label
                  htmlFor="meeting-ringkasan"
                  className="block font-medium text-slate-700 mb-1"
                >
                  Ringkasan Materi Guru & Siswa
                </label>
                <textarea
                  id="meeting-ringkasan"
                  rows={7}
                  value={currentMeeting.ringkasanMateri}
                  onChange={(e) =>
                    updateMeeting(currentMeeting.pertemuan, (m) => ({
                      ...m,
                      ringkasanMateri: e.target.value,
                    }))
                  }
                  placeholder="Tulis ringkasan materi pertemuan ini..."
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg leading-relaxed focus:outline-none focus:border-sky-600"
                />
              </div>

              {/* Poin-poin Penting */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-medium text-slate-700">Poin-Poin Penting</span>
                  <button
                    type="button"
                    onClick={() => handleAddPoint(currentMeeting.pertemuan)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    Tambah Poin
                  </button>
                </div>
                <div className="space-y-2">
                  {currentMeeting.poinPenting.map((pt, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <span className="text-slate-400 font-mono-num w-4 text-right shrink-0">
                        {idx + 1}.
                      </span>
                      <input
                        type="text"
                        value={pt}
                        onChange={(e) =>
                          handleUpdatePoint(currentMeeting.pertemuan, idx, e.target.value)
                        }
                        placeholder="Poin penting materi..."
                        className="flex-1 px-2.5 py-1.5 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-sky-600"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemovePoint(currentMeeting.pertemuan, idx)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                        aria-label="Hapus poin"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ayat / Dalil / Nilai Utama */}
              <div>
                <label htmlFor="meeting-dalil" className="block font-medium text-slate-700 mb-1">
                  Ayat Al-Qur’an / Hadis / Pesan Utama
                </label>
                <input
                  id="meeting-dalil"
                  type="text"
                  value={currentMeeting.ayatAtauDalil}
                  onChange={(e) =>
                    updateMeeting(currentMeeting.pertemuan, (m) => ({
                      ...m,
                      ayatAtauDalil: e.target.value,
                    }))
                  }
                  placeholder="Contoh: Q.S. Al-Hujurat/49:13 atau hadis terkait..."
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
                />
              </div>
            </div>
          </section>

          {/* Kolom Kanan: Editor LKPD Sesuai TP */}
          <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden flex flex-col">
            <div className="px-4 py-3 bg-teal-800 text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-teal-200" />
                <h2 className="text-sm font-semibold">
                  LKPD Pertemuan {currentMeeting.pertemuan} (Sesuai TP)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => handleSyncTujuanFromTP(currentMeeting.pertemuan)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-teal-700 hover:bg-teal-600 rounded-md cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Ambil Tujuan dari TP
              </button>
            </div>

            <div className="p-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="lkpd-title" className="block font-medium text-slate-700 mb-1">
                    Judul LKPD
                  </label>
                  <input
                    id="lkpd-title"
                    type="text"
                    value={currentMeeting.lkpd.title}
                    onChange={(e) =>
                      updateMeeting(currentMeeting.pertemuan, (m) => ({
                        ...m,
                        lkpd: { ...m.lkpd, title: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label htmlFor="lkpd-waktu" className="block font-medium text-slate-700 mb-1">
                    Alokasi Waktu
                  </label>
                  <input
                    id="lkpd-waktu"
                    type="text"
                    value={currentMeeting.lkpd.alokasiWaktu}
                    onChange={(e) =>
                      updateMeeting(currentMeeting.pertemuan, (m) => ({
                        ...m,
                        lkpd: { ...m.lkpd, alokasiWaktu: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="lkpd-tujuan" className="block font-medium text-slate-700 mb-1">
                    Tujuan Pembelajaran / Kegiatan LKPD
                  </label>
                  <textarea
                    id="lkpd-tujuan"
                    rows={3}
                    value={currentMeeting.lkpd.tujuanKegiatan}
                    onChange={(e) =>
                      updateMeeting(currentMeeting.pertemuan, (m) => ({
                        ...m,
                        lkpd: { ...m.lkpd, tujuanKegiatan: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 bg-sky-50/40 border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label htmlFor="lkpd-petunjuk" className="block font-medium text-slate-700 mb-1">
                    Petunjuk Pengerjaan Siswa
                  </label>
                  <textarea
                    id="lkpd-petunjuk"
                    rows={3}
                    value={currentMeeting.lkpd.petunjuk}
                    onChange={(e) =>
                      updateMeeting(currentMeeting.pertemuan, (m) => ({
                        ...m,
                        lkpd: { ...m.lkpd, petunjuk: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              {/* Daftar Soal & Aktivitas LKPD */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800">
                    Daftar Soal & Aktivitas LKPD ({currentMeeting.lkpd.tasks.length})
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {TASK_TYPE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleAddTask(currentMeeting.pertemuan, opt.value)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {currentMeeting.lkpd.tasks.map((task, idx) => (
                  <div
                    key={task.id}
                    className="border border-slate-200 rounded-lg p-3 bg-slate-50/60 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 text-[11px] font-bold bg-sky-900 text-white rounded">
                          No. {idx + 1}
                        </span>
                        <select
                          value={task.type}
                          onChange={(e) => {
                            const nextType = e.target.value as LkpdQuestionType;
                            handleUpdateTask(currentMeeting.pertemuan, task.id, {
                              type: nextType,
                              options:
                                nextType === 'pilihan_ganda'
                                  ? task.options && task.options.length > 0
                                    ? task.options
                                    : ['A. ', 'B. ', 'C. ']
                                  : undefined,
                            });
                          }}
                          className="px-2 py-1 text-[11px] font-medium bg-white border border-slate-300 rounded cursor-pointer"
                        >
                          {TASK_TYPE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteTask(currentMeeting.pertemuan, task.id)}
                        className="p-1 text-rose-600 hover:bg-rose-100 rounded cursor-pointer"
                        aria-label={`Hapus soal ${idx + 1}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <textarea
                      rows={2}
                      value={task.prompt}
                      onChange={(e) =>
                        handleUpdateTask(currentMeeting.pertemuan, task.id, {
                          prompt: e.target.value,
                        })
                      }
                      placeholder="Tuliskan perintah atau pertanyaan LKPD sesuai TP..."
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-teal-600"
                    />

                    {task.type === 'pilihan_ganda' && task.options && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {task.options.map((opt, optIdx) => (
                          <input
                            key={optIdx}
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const nextOpts = [...(task.options || [])];
                              nextOpts[optIdx] = e.target.value;
                              handleUpdateTask(currentMeeting.pertemuan, task.id, {
                                options: nextOpts,
                              });
                            }}
                            placeholder={`Opsi ${String.fromCharCode(65 + optIdx)}`}
                            className="px-2.5 py-1.5 text-[11px] bg-white border border-slate-300 rounded-md focus:outline-none focus:border-teal-600"
                          />
                        ))}
                      </div>
                    )}

                    <input
                      type="text"
                      value={task.answerKey}
                      onChange={(e) =>
                        handleUpdateTask(currentMeeting.pertemuan, task.id, {
                          answerKey: e.target.value,
                        })
                      }
                      placeholder="Pedoman penilaian / kunci jawaban guru..."
                      className="w-full px-2.5 py-1.5 text-[11px] text-teal-900 bg-teal-50/50 border border-teal-200/80 rounded-md focus:outline-none focus:border-teal-600"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label htmlFor="lkpd-rubrik" className="block font-medium text-slate-700 mb-1">
                  Rubrik / Kriteria Penilaian Singkat
                </label>
                <input
                  id="lkpd-rubrik"
                  type="text"
                  value={currentMeeting.lkpd.rubrikSingkat}
                  onChange={(e) =>
                    updateMeeting(currentMeeting.pertemuan, (m) => ({
                      ...m,
                      lkpd: { ...m.lkpd, rubrikSingkat: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600"
                />
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Mode 3: Pratinjau Cetak LKPD (Print-Ready Sheet) */}
      {activeMeetingView !== 'all' && lkpdMode === 'preview' && (
        <div className="space-y-3">
          <div className="no-print flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 font-medium">
              <input
                type="checkbox"
                checked={includeAnswerKey}
                onChange={(e) => setIncludeAnswerKey(e.target.checked)}
                className="rounded border-slate-300 text-teal-600"
              />
              <span>Tampilkan Pedoman/Kunci Jawaban Guru pada LKPD</span>
            </label>
            <span className="text-slate-500">
              Lembar ini siap dicetak atau diunduh ke Microsoft Word (.doc).
            </span>
          </div>

          <div className="print-lkpd-sheet bg-white border border-slate-300 rounded-xl shadow-sm p-6 sm:p-8 max-w-4xl mx-auto text-slate-900 space-y-5">
            {/* Kop LKPD */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-sky-900">
              <div className="flex items-center gap-3">
                {settings.schoolLogo && (
                  <img
                    src={settings.schoolLogo}
                    alt="Logo Sekolah"
                    className="w-12 h-12 object-contain"
                  />
                )}
                <div>
                  <div className="text-sm sm:text-base font-bold text-sky-950 uppercase tracking-tight">
                    Lembar Kerja Peserta Didik (LKPD) — Pertemuan {currentMeeting.pertemuan}
                  </div>
                  <div className="text-xs text-slate-600">
                    {settings.schoolName || '[Isi Nama SD]'} · {settings.subjectName} · Tahun{' '}
                    {settings.academicYear}
                  </div>
                </div>
              </div>
              <div className="text-right text-xs text-slate-600 shrink-0">
                <div className="font-semibold text-sky-900">
                  Kelas {kelas}
                  {rombel} · Bab {effectiveBab}
                </div>
                <div>{currentMeeting.lkpd.alokasiWaktu}</div>
              </div>
            </div>

            {/* Kotak Identitas Siswa */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="border border-slate-300 rounded px-3 py-2">
                <strong>Nama Siswa:</strong> ......................................................
              </div>
              <div className="border border-slate-300 rounded px-3 py-2">
                <strong>Hari / Tanggal:</strong>{' '}
                {currentMeeting.tanggal || '...........................................'}
              </div>
              <div className="border border-slate-300 rounded px-3 py-2">
                <strong>Bab {effectiveBab}:</strong> {CHAPTER_TITLES[kelas][effectiveBab]}
              </div>
              <div className="border border-slate-300 rounded px-3 py-2">
                <strong>Kode TP:</strong>{' '}
                {currentMeeting.lkpd.linkedTpCodes.join(', ') || 'Sesuai Bab'}
              </div>
            </div>

            {/* Tujuan Pembelajaran */}
            <div className="bg-sky-50 border border-sky-200 rounded-lg p-3.5 text-xs space-y-1">
              <div className="font-bold text-sky-950">A. Tujuan Pembelajaran (TP)</div>
              <div className="whitespace-pre-line text-slate-800 leading-relaxed">
                {currentMeeting.lkpd.tujuanKegiatan}
              </div>
            </div>

            {/* Ringkasan Materi */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs space-y-2">
              <div className="font-bold text-slate-900">
                B. Ringkasan Materi ({currentMeeting.judulPertemuan})
              </div>
              <div className="whitespace-pre-line text-slate-700 leading-relaxed">
                {currentMeeting.ringkasanMateri}
              </div>
              {currentMeeting.poinPenting.filter((p) => p.trim() !== '').length > 0 && (
                <ul className="list-disc pl-5 space-y-1 text-slate-700">
                  {currentMeeting.poinPenting
                    .filter((p) => p.trim() !== '')
                    .map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                </ul>
              )}
              {currentMeeting.ayatAtauDalil.trim() !== '' && (
                <div className="text-[11px] font-medium text-teal-800 pt-1">
                  Dalil / Pesan Utama: {currentMeeting.ayatAtauDalil}
                </div>
              )}
            </div>

            {/* Petunjuk */}
            <div className="text-xs space-y-1">
              <div className="font-bold text-slate-900">C. Petunjuk Pengerjaan</div>
              <div className="whitespace-pre-line text-slate-700 leading-relaxed">
                {currentMeeting.lkpd.petunjuk}
              </div>
            </div>

            {/* Tugas & Soal */}
            <div className="space-y-4">
              <div className="text-xs font-bold text-sky-950">
                D. Tugas & Aktivitas Siswa ({currentMeeting.lkpd.title})
              </div>
              {currentMeeting.lkpd.tasks.map((task, idx) => (
                <div key={task.id} className="text-xs space-y-1.5 break-inside-avoid">
                  <div className="font-semibold text-slate-900">
                    {idx + 1}. {task.prompt}
                  </div>
                  {task.type === 'pilihan_ganda' && task.options && task.options.length > 0 ? (
                    <div className="pl-5 space-y-1 text-slate-800">
                      {task.options.map((opt, optIdx) => (
                        <div key={optIdx}>{opt}</div>
                      ))}
                    </div>
                  ) : (
                    <div className="ml-4 border border-slate-300 rounded-md min-h-[68px] bg-white p-2" />
                  )}
                  {includeAnswerKey && task.answerKey.trim() !== '' && (
                    <div className="ml-4 text-[11px] italic text-teal-800">
                      Pedoman/Kunci: {task.answerKey}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Footer Penilaian & Tanda Tangan */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-4 border-t border-slate-200 text-xs">
              <div className="sm:col-span-7 border border-slate-300 rounded-lg p-3 space-y-1">
                <div className="font-semibold text-slate-800">Catatan & Nilai Guru:</div>
                <div className="text-[11px] text-slate-500">
                  {currentMeeting.lkpd.rubrikSingkat}
                </div>
              </div>
              <div className="sm:col-span-5 border border-slate-300 rounded-lg p-3 text-center flex flex-col justify-between min-h-[96px]">
                <div>Guru PAI & Budi Pekerti</div>
                <div className="pt-8">
                  <div className="font-bold text-slate-900">
                    {settings.teacherName || '[Nama Guru PAI]'}
                  </div>
                  {settings.nip && (
                    <div className="text-[11px] text-slate-600 font-mono-num">
                      NIP. {settings.nip}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="text-[10px] text-right text-slate-400">
              Dibuat oleh SITTI MAHDALENA,S.Pd.Gr
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
