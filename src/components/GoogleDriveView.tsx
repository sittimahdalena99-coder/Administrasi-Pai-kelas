import { useCallback, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  CloudUpload,
  Download,
  ExternalLink,
  FileJson,
  FileSpreadsheet,
  FolderOpen,
  HardDrive,
  LogOut,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  deleteDriveFile,
  downloadDriveFileText,
  downloadDriveFileToBrowser,
  DriveAuthError,
  DriveFileItem,
  ensurePAIFolder,
  findFileInFolderByName,
  findPAIFolder,
  listDriveFiles,
  uploadBlobToDrive,
} from '../services/googleDrive';
import { AppState, KelasLevel, RombelLetter, ToastMessage } from '../types/pai';
import { buildFullWorkbookBlob } from '../utils/excelExport';
import { normalizeAppState } from '../utils/storage';
import { GoogleSignInButton } from './GoogleSignInButton';

interface GoogleDriveViewProps {
  isCheckingAuth: boolean;
  needsAuth: boolean;
  isLoggingIn: boolean;
  authNotice: string | null;
  user: User | null;
  accessToken: string | null;
  appState: AppState;
  activeKelas: KelasLevel;
  activeRombel: RombelLetter;
  onSignIn: () => void;
  onSignOut: () => void;
  onAuthExpired: () => void;
  onRestoreState: (nextState: AppState) => void;
  onToast: (text: string, type?: ToastMessage['type']) => void;
}

type ConfirmAction =
  | { type: 'none' }
  | { type: 'overwrite-json'; existingFile: DriveFileItem; fileName: string; blob: Blob; folderId: string }
  | { type: 'overwrite-xlsx'; existingFile: DriveFileItem; fileName: string; blob: Blob; folderId: string }
  | { type: 'restore-json'; file: DriveFileItem }
  | { type: 'delete-file'; file: DriveFileItem };

function formatFileSize(bytesStr?: string): string {
  if (!bytesStr) return '-';
  const bytes = Number(bytesStr);
  if (Number.isNaN(bytes) || bytes === 0) return '-';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso?: string): string {
  if (!iso) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function GoogleDriveView({
  isCheckingAuth,
  needsAuth,
  isLoggingIn,
  authNotice,
  user,
  accessToken,
  appState,
  activeKelas,
  activeRombel,
  onSignIn,
  onSignOut,
  onAuthExpired,
  onRestoreState,
  onToast,
}: GoogleDriveViewProps) {
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [folderId, setFolderId] = useState<string | null>(null);
  const [onlyAppFolder, setOnlyAppFolder] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>({ type: 'none' });

  const loadFiles = useCallback(async () => {
    if (!accessToken) return;
    setIsLoading(true);
    setApiError(null);
    try {
      let targetFolderId = folderId;
      if (onlyAppFolder && !targetFolderId) {
        const folder = await findPAIFolder(accessToken);
        targetFolderId = folder?.id || null;
        setFolderId(targetFolderId);
      }
      if (onlyAppFolder && !targetFolderId) {
        setFiles([]);
      } else {
        const list = await listDriveFiles(accessToken, {
          search: searchQuery,
          onlyAppFolder,
          folderId: targetFolderId,
        });
        setFiles(list);
      }
    } catch (err) {
      if (err instanceof DriveAuthError) {
        onAuthExpired();
        onToast(err.message, 'warning');
      } else {
        setApiError(err instanceof Error ? err.message : 'Gagal memuat daftar file Google Drive.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, folderId, onlyAppFolder, searchQuery, onAuthExpired, onToast]);

  useEffect(() => {
    if (!needsAuth && accessToken) {
      loadFiles();
    }
  }, [needsAuth, accessToken, loadFiles]);

  const handleSaveJsonToDrive = async () => {
    if (!accessToken) return;
    setIsUploading(true);
    setApiError(null);
    try {
      const targetFolderId = folderId || (await ensurePAIFolder(accessToken));
      setFolderId(targetFolderId);

      const fileName = 'administrasi-pai-sd-backup.json';
      const payload = {
        ...appState,
        exportedBy: 'SITTI MAHDALENA,S.Pd.Gr',
        exportedAt: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });

      const existing = await findFileInFolderByName(accessToken, targetFolderId, fileName);
      if (existing) {
        setConfirmAction({
          type: 'overwrite-json',
          existingFile: existing,
          fileName,
          blob,
          folderId: targetFolderId,
        });
        setIsUploading(false);
        return;
      }

      await uploadBlobToDrive(accessToken, fileName, blob, targetFolderId);
      onToast(`Backup "${fileName}" berhasil disimpan ke Google Drive`);
      await loadFiles();
    } catch (err) {
      if (err instanceof DriveAuthError) {
        onAuthExpired();
      } else {
        onToast(err instanceof Error ? err.message : 'Gagal menyimpan ke Google Drive', 'error');
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveExcelToDrive = async () => {
    if (!accessToken) return;
    setIsUploading(true);
    setApiError(null);
    try {
      const targetFolderId = folderId || (await ensurePAIFolder(accessToken));
      setFolderId(targetFolderId);

      const { blob, fileName } = buildFullWorkbookBlob(appState, activeKelas, activeRombel);
      const existing = await findFileInFolderByName(accessToken, targetFolderId, fileName);
      if (existing) {
        setConfirmAction({
          type: 'overwrite-xlsx',
          existingFile: existing,
          fileName,
          blob,
          folderId: targetFolderId,
        });
        setIsUploading(false);
        return;
      }

      await uploadBlobToDrive(accessToken, fileName, blob, targetFolderId);
      onToast(`Workbook "${fileName}" berhasil diunggah ke Google Drive`);
      await loadFiles();
    } catch (err) {
      if (err instanceof DriveAuthError) {
        onAuthExpired();
      } else {
        onToast(err instanceof Error ? err.message : 'Gagal mengunggah Excel ke Google Drive', 'error');
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownloadFile = async (file: DriveFileItem) => {
    if (!accessToken) return;
    try {
      await downloadDriveFileToBrowser(accessToken, file.id, file.name);
      onToast(`Mengunduh "${file.name}"`);
    } catch (err) {
      if (err instanceof DriveAuthError) onAuthExpired();
      else onToast('Gagal mengunduh file dari Google Drive', 'error');
    }
  };

  const handleExecuteConfirmed = async () => {
    if (!accessToken || confirmAction.type === 'none') return;
    const action = confirmAction;
    setConfirmAction({ type: 'none' });
    setIsUploading(true);

    try {
      if (action.type === 'overwrite-json' || action.type === 'overwrite-xlsx') {
        await uploadBlobToDrive(
          accessToken,
          action.fileName,
          action.blob,
          action.folderId,
          action.existingFile.id
        );
        onToast(`File "${action.fileName}" di Google Drive berhasil diperbarui`);
        await loadFiles();
      } else if (action.type === 'restore-json') {
        const text = await downloadDriveFileText(accessToken, action.file.id);
        const parsed = JSON.parse(text);
        const normalized = normalizeAppState(parsed);
        onRestoreState(normalized);
        onToast(`Data berhasil dipulihkan dari "${action.file.name}"`);
      } else if (action.type === 'delete-file') {
        await deleteDriveFile(accessToken, action.file.id);
        onToast(`File "${action.file.name}" dihapus dari Google Drive`, 'info');
        await loadFiles();
      }
    } catch (err) {
      if (err instanceof DriveAuthError) {
        onAuthExpired();
      } else {
        onToast(err instanceof Error ? err.message : 'Operasi Google Drive gagal', 'error');
      }
    } finally {
      setIsUploading(false);
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 flex flex-col items-center justify-center gap-3">
        <RefreshCw className="w-6 h-6 text-sky-700 animate-spin" />
        <p className="text-xs text-slate-500">Memeriksa status koneksi Google Drive...</p>
      </div>
    );
  }

  if (needsAuth) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-12 max-w-2xl mx-auto my-6 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-800">
          <HardDrive className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">Hubungkan Google Drive</h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
            Masuk dengan akun Google Anda untuk menyimpan cadangan data Administrasi PAI (`.json`),
            mengunggah Workbook Excel Lengkap (`.xlsx`) ke folder{' '}
            <strong>Administrasi PAI SD</strong>, serta memulihkan file kapan saja.
          </p>
        </div>

        {authNotice && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
            {authNotice}
          </div>
        )}

        <div className="flex justify-center pt-1">
          <GoogleSignInButton onClick={onSignIn} disabled={isLoggingIn} />
        </div>

        <p className="text-[11px] text-slate-400">
          Akses hanya digunakan atas izin Anda untuk membaca dan menyimpan file Administrasi PAI di Google Drive.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Connected Account Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'Akun Google'}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full border border-slate-200 object-cover shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-sky-100 text-sky-900 font-semibold flex items-center justify-center shrink-0">
              {(user?.displayName || user?.email || 'G')[0].toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 truncate">
              {user?.displayName || 'Pengguna Google'}
            </div>
            <div className="text-xs text-slate-500 truncate">{user?.email}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSaveJsonToDrive}
            disabled={isUploading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-sky-800 hover:bg-sky-900 disabled:bg-slate-300 rounded-lg transition-colors cursor-pointer"
          >
            <CloudUpload className="w-3.5 h-3.5" />
            Simpan Backup (.json) ke Drive
          </button>
          <button
            type="button"
            onClick={handleSaveExcelToDrive}
            disabled={isUploading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 rounded-lg transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Unggah Excel Lengkap (.xlsx)
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar
          </button>
        </div>
      </div>

      {apiError && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between gap-3 text-xs text-rose-800">
          <span>{apiError}</span>
          <button
            type="button"
            onClick={loadFiles}
            className="px-3 py-1 bg-white border border-rose-300 rounded-md font-medium hover:bg-rose-100 cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Filter & File Browser */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setOnlyAppFolder(true)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  onlyAppFolder
                    ? 'bg-white text-sky-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Folder Administrasi PAI SD
              </button>
              <button
                type="button"
                onClick={() => setOnlyAppFolder(false)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  !onlyAppFolder
                    ? 'bg-white text-sky-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semua File Drive
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari file di Google Drive..."
                className="pl-8 pr-3 py-1.5 w-60 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:border-sky-600"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={loadFiles}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Muat Ulang
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Nama Berkas</th>
                <th className="py-3 px-4 font-semibold w-44">Terakhir Diubah</th>
                <th className="py-3 px-4 font-semibold w-24 text-right">Ukuran</th>
                <th className="py-3 px-4 font-semibold w-64 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="h-[44px]">
                    <td className="px-4 py-2.5" colSpan={4}>
                      <div className="h-4 bg-slate-100 rounded animate-pulse w-full" />
                    </td>
                  </tr>
                ))
              ) : files.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 px-4 text-center text-slate-500">
                    <FolderOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <div>
                      {onlyAppFolder
                        ? 'Belum ada file di folder "Administrasi PAI SD" Google Drive Anda. Klik "Simpan Backup (.json) ke Drive" atau "Unggah Excel Lengkap (.xlsx)" di atas.'
                        : 'Tidak ada berkas yang cocok dengan pencarian Anda.'}
                    </div>
                  </td>
                </tr>
              ) : (
                files.map((file) => {
                  const isJson = file.name.toLowerCase().endsWith('.json');
                  const isXlsx =
                    file.name.toLowerCase().endsWith('.xlsx') ||
                    file.mimeType.includes('spreadsheet');

                  return (
                    <tr key={file.id} className="hover:bg-sky-50/40 transition-colors">
                      <td className="py-2.5 px-4 font-medium text-slate-800">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isJson ? (
                            <FileJson className="w-4 h-4 text-sky-700 shrink-0" />
                          ) : isXlsx ? (
                            <FileSpreadsheet className="w-4 h-4 text-teal-700 shrink-0" />
                          ) : (
                            <HardDrive className="w-4 h-4 text-slate-500 shrink-0" />
                          )}
                          <span className="truncate">{file.name}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 font-mono-num text-slate-500 whitespace-nowrap">
                        {formatDate(file.modifiedTime)}
                      </td>
                      <td className="py-2.5 px-4 font-mono-num text-slate-500 text-right whitespace-nowrap">
                        {formatFileSize(file.size)}
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {isJson && (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ type: 'restore-json', file })}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              Pulihkan
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDownloadFile(file)}
                            title="Unduh file"
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          {file.webViewLink && (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Buka di Google Drive"
                              className="p-1.5 text-slate-600 hover:bg-slate-100 rounded"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setConfirmAction({ type: 'delete-file', file })}
                            title="Hapus dari Google Drive"
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Explicit Confirmation Modal for Mutating / Destructive Drive Actions */}
      {confirmAction.type !== 'none' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-900">
                  {confirmAction.type === 'delete-file'
                    ? 'Hapus Berkas dari Google Drive?'
                    : confirmAction.type === 'restore-json'
                    ? 'Pulihkan Data dari Google Drive?'
                    : 'Perbarui Berkas di Google Drive?'}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {confirmAction.type === 'delete-file'
                    ? `Anda akan menghapus berkas "${confirmAction.file.name}" secara permanen dari Google Drive Anda. Tindakan ini tidak dapat dibatalkan.`
                    : confirmAction.type === 'restore-json'
                    ? `Anda akan memulihkan seluruh data aplikasi dari berkas "${confirmAction.file.name}". Data lokal saat ini akan digantikan oleh isi cadangan tersebut.`
                    : `Berkas "${confirmAction.fileName}" sudah ada di folder Administrasi PAI SD. Lanjutkan menimpa isi berkas tersebut di Google Drive?`}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction({ type: 'none' })}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleExecuteConfirmed}
                className={`px-4 py-2 text-xs font-medium text-white rounded-lg cursor-pointer ${
                  confirmAction.type === 'delete-file'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-sky-800 hover:bg-sky-900'
                }`}
              >
                {confirmAction.type === 'delete-file'
                  ? 'Ya, Hapus Berkas'
                  : confirmAction.type === 'restore-json'
                  ? 'Ya, Pulihkan Data'
                  : 'Ya, Perbarui Berkas'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
