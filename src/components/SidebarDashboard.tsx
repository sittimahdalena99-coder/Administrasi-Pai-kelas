import React, { useRef, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import {
  BookOpen,
  CalendarCheck2,
  ClipboardList,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  HardDrive,
  HeartHandshake,
  Laptop,
  Pencil,
  Sparkles,
  Upload,
  User,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useOfflineReady, useOnlineStatus, usePWAInstall } from '../hooks/usePWA';
import { AppTab, SchoolSettings } from '../types/pai';
import { GoogleSignInButton } from './GoogleSignInButton';

interface SidebarDashboardProps {
  activeTab: AppTab;
  settings: SchoolSettings;
  mobileOpen: boolean;
  driveUser: FirebaseUser | null;
  needsDriveAuth: boolean;
  isDriveSigningIn: boolean;
  onDriveSignIn: () => void;
  onCloseMobile: () => void;
  onTabChange: (tab: AppTab) => void;
  onOpenSettings: () => void;
  onExportFull: () => void;
  onBackupJSON: () => void;
  onImportJSON: (file: File) => void;
}

export function SidebarDashboard({
  activeTab,
  settings,
  mobileOpen,
  driveUser,
  needsDriveAuth,
  isDriveSigningIn,
  onDriveSignIn,
  onCloseMobile,
  onTabChange,
  onOpenSettings,
  onExportFull,
  onBackupJSON,
  onImportJSON,
}: SidebarDashboardProps) {
  const isOnline = useOnlineStatus();
  const isOfflineReady = useOfflineReady();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showOfflineGuide, setShowOfflineGuide] = useState(false);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  const navItems: Array<{
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    tag?: string;
  }> = [
    { id: 'nilai', label: 'Rekap Nilai', icon: ClipboardList },
    { id: 'hadir', label: 'Daftar Hadir', icon: CalendarCheck2 },
    { id: 'keaktifan', label: 'Catatan Keaktifan', icon: Sparkles, tag: 'Kelas 1' },
    { id: 'hafalan', label: 'Hafalan Surah Pendek', icon: BookOpen },
    { id: 'shalat', label: 'Praktik Shalat', icon: HeartHandshake },
    { id: 'materi', label: 'Materi & LKPD', icon: FileText, tag: '3 Pertemuan' },
    { id: 'soal', label: 'Bank Soal', icon: FileCheck2, tag: 'SAS & Formatif' },
    { id: 'tp', label: 'Tujuan Pembelajaran', icon: GraduationCap },
    { id: 'drive', label: 'Google Drive', icon: HardDrive },
  ];

  const handleJSONFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJSON(file);
      e.target.value = '';
    }
  };

  const sidebarContent = (
    <aside className="w-[272px] h-full bg-sky-950 text-white flex flex-col border-r border-sky-900 select-none">
      {/* Brand Title */}
      <div className="px-4 py-4 border-b border-sky-900 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <svg
            width="26"
            height="26"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0 text-sky-300"
          >
            <rect x="6" y="6" width="20" height="20" rx="2" stroke="currentColor" strokeWidth="1.75" />
            <rect
              x="6"
              y="6"
              width="20"
              height="20"
              rx="2"
              transform="rotate(45 16 16)"
              stroke="currentColor"
              strokeWidth="1.75"
            />
            <circle cx="16" cy="16" r="4" fill="currentColor" fillOpacity="0.35" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <div className="min-w-0">
            <div className="text-sm font-semibold tracking-tight truncate">Administrasi PAI SD</div>
            <div className="text-[11px] text-sky-300/80 truncate">Kurikulum Merdeka</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-sky-200 hover:text-white rounded-md cursor-pointer"
          aria-label="Tutup menu samping"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Dasbor Identitas Guru & Sekolah */}
      <div className="p-4 border-b border-sky-900/90 bg-sky-900/30 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold tracking-wide text-sky-300">
            Identitas Guru & Sekolah
          </span>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-sky-100 bg-sky-800/80 hover:bg-sky-800 rounded-md transition-colors cursor-pointer"
          >
            <Pencil className="w-3 h-3" />
            Lengkapi
          </button>
        </div>

        {/* Logo Sekolah + Foto Guru */}
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-lg bg-sky-900 border border-sky-800 flex items-center justify-center overflow-hidden shrink-0"
            title="Logo Sekolah"
          >
            {settings.schoolLogo ? (
              <img
                src={settings.schoolLogo}
                alt="Logo Sekolah"
                className="w-full h-full object-contain bg-white p-0.5"
              />
            ) : (
              <GraduationCap className="w-5 h-5 text-sky-300" />
            )}
          </div>
          <div
            className="w-11 h-11 rounded-lg bg-sky-900 border border-sky-800 flex items-center justify-center overflow-hidden shrink-0"
            title="Foto Guru PAI"
          >
            {settings.teacherPhoto ? (
              <img
                src={settings.teacherPhoto}
                alt="Foto Guru"
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-5 h-5 text-sky-300" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-white truncate" title={settings.teacherName || '[Isi Nama Guru & Gelar]'}>
              {settings.teacherName || '[Isi Nama Guru & Gelar]'}
            </div>
            <div className="text-[11px] text-sky-200/80 truncate" title={settings.schoolName || '[Isi Nama SD]'}>
              {settings.schoolName || '[Isi Nama SD]'}
            </div>
          </div>
        </div>

        {/* Detail NIP, Mapel, Tahun, KKTP */}
        <div className="space-y-1 text-[11px] text-sky-100/90 pt-1 border-t border-sky-800/70">
          <div className="flex justify-between gap-2">
            <span className="text-sky-300/80 shrink-0">NIP</span>
            <span className="font-mono-num truncate text-right">{settings.nip || 'Belum diisi'}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-sky-300/80 shrink-0">Mapel</span>
            <span className="truncate text-right" title={settings.subjectName}>
              {settings.subjectName}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-sky-300/80 shrink-0">Tahun · KKTP</span>
            <span className="font-mono-num text-right">
              {settings.academicYear} · {settings.kktp}
            </span>
          </div>
        </div>
      </div>

      {/* Navigasi Menu Utama */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1" aria-label="Menu Navigasi Samping">
        <div className="px-2 pb-1 text-[11px] font-semibold text-sky-300/80">
          Menu Administrasi
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onTabChange(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer text-left ${
                active
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-sky-100/85 hover:bg-sky-900/70 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate flex-1">{item.label}</span>
              {item.tag && (
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                    active ? 'bg-teal-800 text-teal-100' : 'bg-sky-900 text-sky-300'
                  }`}
                >
                  {item.tag}
                </span>
              )}
            </button>
          );
        })}

        {/* Ekspor & Impor Data */}
        <div className="pt-4 mt-3 border-t border-sky-900 space-y-1.5">
          <div className="px-2 pb-1 text-[11px] font-semibold text-sky-300/80">
            Ekspor & Impor Data
          </div>
          <button
            type="button"
            onClick={onExportFull}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-white bg-sky-800 hover:bg-sky-700 rounded-lg transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 shrink-0 text-teal-300" />
            <span className="truncate">Ekspor Semua (.xlsx)</span>
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={onBackupJSON}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11px] font-medium text-sky-100 bg-sky-900/80 hover:bg-sky-800 border border-sky-800 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>Ekspor JSON</span>
            </button>
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11px] font-medium text-sky-100 bg-sky-900/80 hover:bg-sky-800 border border-sky-800 rounded-lg transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>Impor JSON</span>
            </button>
          </div>
          <input
            ref={jsonInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleJSONFile}
            className="hidden"
          />
          <div className="pt-2">
            {needsDriveAuth ? (
              <GoogleSignInButton
                onClick={onDriveSignIn}
                disabled={isDriveSigningIn}
                compact
              />
            ) : (
              <button
                type="button"
                onClick={() => {
                  onTabChange('drive');
                  onCloseMobile();
                }}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 text-[11px] font-medium text-teal-100 bg-teal-950/60 hover:bg-teal-900/70 border border-teal-800/80 rounded-lg transition-colors cursor-pointer"
              >
                <span className="truncate">
                  Drive: {driveUser?.email || 'Terhubung'}
                </span>
                <span className="text-teal-300 shrink-0">Buka</span>
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Footer: Status Online/Offline, Install Offline PWA, Attribution */}
      <div className="p-3.5 border-t border-sky-900 bg-sky-950 space-y-2.5">
        {/* Status Koneksi Online/Offline */}
        <div
          className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium ${
            isOnline
              ? 'bg-emerald-950/60 border-emerald-800/80 text-emerald-200'
              : 'bg-amber-950/70 border-amber-700 text-amber-200'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                isOnline ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
              }`}
            />
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">{isOnline ? 'Status: Online' : 'Status: Offline'}</span>
          </div>
          <span className="text-[10px] opacity-90 shrink-0">
            {isOfflineReady ? 'Siap Offline' : 'Lokal Aktif'}
          </span>
        </div>

        {/* Tombol Mode Offline / Pasang Aplikasi (PWA) */}
        {!isInstalled && (
          <button
            type="button"
            onClick={() => {
              if (isInstallable) {
                install();
              } else {
                setShowOfflineGuide(true);
              }
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-sky-950 bg-sky-300 hover:bg-sky-200 rounded-lg transition-colors cursor-pointer"
          >
            <Laptop className="w-3.5 h-3.5 shrink-0" />
            <span>{isInstallable ? 'Pasang Mode Offline' : 'Mode Offline & Pasang'}</span>
          </button>
        )}

        {/* Label Pembuat */}
        <div className="pt-1.5 border-t border-sky-900/80 text-[11px] leading-snug text-sky-200/90">
          <div className="text-[10px] text-sky-400">Dibuat oleh</div>
          <div className="font-semibold text-white">SITTI MAHDALENA,S.Pd.Gr</div>
        </div>
      </div>

      {showOfflineGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white text-slate-900 rounded-xl p-5 max-w-sm w-full shadow-xl space-y-3">
            <h3 className="text-sm font-semibold">Mode Offline Aplikasi PAI SD</h3>
            <div className="text-xs text-slate-600 leading-relaxed space-y-2">
              <p>
                Aplikasi ini menyimpan seluruh data otomatis di perangkat Anda sehingga{' '}
                <strong>tetap dapat dibuka dan diisi tanpa internet</strong>.
              </p>
              {isIOS ? (
                <p>
                  <strong>Di iPhone/iPad (Safari):</strong> Ketuk tombol <strong>Bagikan (Share)</strong>{' '}
                  lalu pilih <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>.
                </p>
              ) : (
                <p>
                  <strong>Di Chrome / Edge / Android:</strong> Klik ikon{' '}
                  <strong>Install / Tambah ke Layar Utama</strong> di bilah alamat atau menu{' '}
                  <strong>⋮</strong> peramban agar aplikasi tersimpan sebagai aplikasi offline.
                </p>
              )}
              <p className="text-[11px] text-slate-500">
                Status cache offline: {isOfflineReady ? 'Aktif & siap digunakan luring.' : 'Menyimpan aset lokal otomatis.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowOfflineGuide(false)}
              className="w-full py-2 text-xs font-medium bg-sky-900 text-white rounded-lg cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </aside>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <div className="no-print hidden lg:block shrink-0 h-screen sticky top-0 z-30">
        {sidebarContent}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
