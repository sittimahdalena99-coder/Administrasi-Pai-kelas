import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  GraduationCap,
  ImagePlus,
  RotateCcw,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { KelasLevel, RombelLetter, SchoolSettings } from '../types/pai';
import { compressImageFileToDataUrl } from '../utils/storage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SchoolSettings;
  activeKelas: KelasLevel;
  activeRombel: RombelLetter;
  onSaveSettings: (next: SchoolSettings) => void;
  onBackupJSON: () => void;
  onRestoreJSON: (file: File) => void;
  onResetRombel: () => void;
  onResetAll: () => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  settings,
  activeKelas,
  activeRombel,
  onSaveSettings,
  onBackupJSON,
  onRestoreJSON,
  onResetRombel,
  onResetAll,
}: SettingsModalProps) {
  const [form, setForm] = useState<SchoolSettings>(settings);
  const [confirmMode, setConfirmMode] = useState<'none' | 'rombel' | 'all'>('none');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clampedKktp = Math.max(0, Math.min(100, Number(form.kktp) || 0));
    onSaveSettings({
      ...form,
      schoolName: form.schoolName.trim(),
      teacherName: form.teacherName.trim(),
      nip: form.nip.trim(),
      subjectName: form.subjectName.trim() || 'Pendidikan Agama Islam & Budi Pekerti',
      academicYear: form.academicYear.trim() || '2026/2027',
      kktp: clampedKktp,
    });
    onClose();
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'schoolLogo' | 'teacherPhoto'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 240);
      setForm((prev) => ({ ...prev, [field]: dataUrl }));
    } catch {
      // ignore invalid image
    }
    e.target.value = '';
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onRestoreJSON(file);
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70 shrink-0">
          <div>
            <h2 id="settings-modal-title" className="text-base font-semibold text-slate-900">
              Dasbor Identitas Guru, Logo & Pengaturan
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Seluruh data, foto, dan logo tersimpan otomatis secara lokal (aman saat offline).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
            aria-label="Tutup pengaturan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* Logo Sekolah & Foto Guru */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
                {form.schoolLogo ? (
                  <img src={form.schoolLogo} alt="Logo Sekolah" className="w-full h-full object-contain p-1" />
                ) : (
                  <GraduationCap className="w-7 h-7 text-slate-400" />
                )}
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-slate-800">Logo Sekolah</div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-md cursor-pointer"
                  >
                    <ImagePlus className="w-3 h-3" />
                    Unggah Logo
                  </button>
                  {form.schoolLogo && (
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, schoolLogo: '' }))}
                      className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                      title="Hapus logo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'schoolLogo')}
                  className="hidden"
                />
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
                {form.teacherPhoto ? (
                  <img src={form.teacherPhoto} alt="Foto Guru" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-7 h-7 text-slate-400" />
                )}
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-slate-800">Foto Guru PAI</div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-md cursor-pointer"
                  >
                    <ImagePlus className="w-3 h-3" />
                    Unggah Foto
                  </button>
                  {form.teacherPhoto && (
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, teacherPhoto: '' }))}
                      className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                      title="Hapus foto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'teacherPhoto')}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="schoolName" className="block text-xs font-medium text-slate-700 mb-1.5">
                Nama Sekolah
              </label>
              <input
                id="schoolName"
                type="text"
                value={form.schoolName}
                onChange={(e) => setForm((prev) => ({ ...prev, schoolName: e.target.value }))}
                placeholder="[Isi Nama SD]"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15"
              />
            </div>

            <div>
              <label htmlFor="teacherName" className="block text-xs font-medium text-slate-700 mb-1.5">
                Nama Guru & Gelar
              </label>
              <input
                id="teacherName"
                type="text"
                value={form.teacherName}
                onChange={(e) => setForm((prev) => ({ ...prev, teacherName: e.target.value }))}
                placeholder="[Isi Nama Guru & Gelar]"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15"
              />
            </div>

            <div>
              <label htmlFor="teacherNip" className="block text-xs font-medium text-slate-700 mb-1.5">
                NIP / NUPTK
              </label>
              <input
                id="teacherNip"
                type="text"
                value={form.nip}
                onChange={(e) => setForm((prev) => ({ ...prev, nip: e.target.value }))}
                placeholder="cth. 19900101 202012 2 001"
                className="w-full px-3 py-2 text-sm font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="subjectName" className="block text-xs font-medium text-slate-700 mb-1.5">
                Mata Pelajaran Agama
              </label>
              <input
                id="subjectName"
                type="text"
                value={form.subjectName}
                onChange={(e) => setForm((prev) => ({ ...prev, subjectName: e.target.value }))}
                placeholder="Pendidikan Agama Islam & Budi Pekerti"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15"
              />
            </div>

            <div>
              <label htmlFor="academicYear" className="block text-xs font-medium text-slate-700 mb-1.5">
                Tahun Pelajaran
              </label>
              <input
                id="academicYear"
                type="text"
                value={form.academicYear}
                onChange={(e) => setForm((prev) => ({ ...prev, academicYear: e.target.value }))}
                placeholder="2026/2027"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15"
              />
            </div>

            <div>
              <label htmlFor="kktp" className="block text-xs font-medium text-slate-700 mb-1.5">
                KKTP / KKM PAI (0–100)
              </label>
              <input
                id="kktp"
                type="number"
                min={0}
                max={100}
                value={form.kktp}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    kktp: e.target.value === '' ? 0 : Math.max(0, Math.min(100, Number(e.target.value))),
                  }))
                }
                className="w-full px-3 py-2 text-sm font-mono-num bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-3">
            <h3 className="text-xs font-semibold text-slate-700">
              Ekspor & Impor Cadangan (JSON)
            </h3>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onBackupJSON}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Ekspor Data JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Impor Data JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-3">
            <h3 className="text-xs font-semibold text-slate-700">Reset Data</h3>
            {confirmMode === 'none' ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmMode('rombel')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Kosongkan Kelas {activeKelas}
                  {activeRombel}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmMode('all')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Seluruh Aplikasi
                </button>
              </div>
            ) : (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-lg space-y-3">
                <div className="flex items-start gap-2.5 text-xs text-rose-900">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <p>
                    {confirmMode === 'rombel'
                      ? `Yakin ingin mengosongkan seluruh data siswa, nilai, kehadiran, hafalan, dan praktik shalat pada Kelas ${activeKelas}${activeRombel}?`
                      : 'Yakin ingin mereset seluruh data aplikasi kembali ke awal?'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmMode === 'rombel') onResetRombel();
                      else onResetAll();
                      setConfirmMode('none');
                      onClose();
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-md cursor-pointer"
                  >
                    Ya, Lanjutkan Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmMode('none')}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              Tutup
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-sky-800 hover:bg-sky-900 rounded-lg cursor-pointer"
            >
              Simpan Identitas
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
