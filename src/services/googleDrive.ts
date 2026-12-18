export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
  webViewLink?: string;
  parents?: string[];
}

export class DriveAuthError extends Error {
  constructor(message = 'Sesi Google Drive berakhir. Silakan masuk kembali.') {
    super(message);
    this.name = 'DriveAuthError';
  }
}

const DRIVE_FOLDER_NAME = 'Administrasi PAI SD';
const FOLDER_MIME = 'application/vnd.google-apps.folder';

async function driveFetch(url: string, accessToken: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(url, {
    ...init,
    headers: {
      ...(init?.headers || {}),
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (res.status === 401) {
    throw new DriveAuthError();
  }

  if (!res.ok) {
    let errText = `Permintaan Google Drive gagal (${res.status})`;
    try {
      const json = await res.json();
      if (json?.error?.message) errText = json.error.message;
    } catch {
      // ignore json parse failure
    }
    throw new Error(errText);
  }

  return res;
}

export async function findPAIFolder(accessToken: string): Promise<DriveFileItem | null> {
  const q = `name = '${DRIVE_FOLDER_NAME}' and mimeType = '${FOLDER_MIME}' and trashed = false`;
  const params = new URLSearchParams({
    q,
    fields: 'files(id, name, mimeType)',
    pageSize: '1',
  });
  const res = await driveFetch(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    accessToken
  );
  const data = await res.json();
  return data.files?.[0] || null;
}

export async function ensurePAIFolder(accessToken: string): Promise<string> {
  const existing = await findPAIFolder(accessToken);
  if (existing) return existing.id;

  const res = await driveFetch('https://www.googleapis.com/drive/v3/files', accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: DRIVE_FOLDER_NAME,
      mimeType: FOLDER_MIME,
    }),
  });
  const created = await res.json();
  return created.id as string;
}

export async function listDriveFiles(
  accessToken: string,
  options?: { search?: string; onlyAppFolder?: boolean; folderId?: string | null }
): Promise<DriveFileItem[]> {
  const clauses: string[] = ['trashed = false', `mimeType != '${FOLDER_MIME}'`];

  if (options?.onlyAppFolder && options.folderId) {
    clauses.push(`'${options.folderId}' in parents`);
  }
  if (options?.search && options.search.trim() !== '') {
    const safe = options.search.trim().replace(/'/g, "\\'");
    clauses.push(`name contains '${safe}'`);
  }

  const params = new URLSearchParams({
    q: clauses.join(' and '),
    fields: 'files(id, name, mimeType, modifiedTime, size, webViewLink, parents)',
    orderBy: 'modifiedTime desc',
    pageSize: '50',
  });

  const res = await driveFetch(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    accessToken
  );
  const data = await res.json();
  return (data.files || []) as DriveFileItem[];
}

export async function findFileInFolderByName(
  accessToken: string,
  folderId: string,
  fileName: string
): Promise<DriveFileItem | null> {
  const safeName = fileName.replace(/'/g, "\\'");
  const params = new URLSearchParams({
    q: `name = '${safeName}' and '${folderId}' in parents and trashed = false`,
    fields: 'files(id, name, mimeType, modifiedTime, size, webViewLink)',
    pageSize: '1',
  });
  const res = await driveFetch(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    accessToken
  );
  const data = await res.json();
  return data.files?.[0] || null;
}

export async function uploadBlobToDrive(
  accessToken: string,
  fileName: string,
  blob: Blob,
  folderId: string,
  existingFileId?: string
): Promise<DriveFileItem> {
  const boundary = `pai_sd_boundary_${Date.now()}`;
  const metadata = existingFileId
    ? { name: fileName }
    : { name: fileName, parents: [folderId] };

  const metaPart = new Blob(
    [
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n`,
      JSON.stringify(metadata),
      `\r\n--${boundary}\r\nContent-Type: ${blob.type || 'application/octet-stream'}\r\n\r\n`,
    ],
    { type: 'text/plain' }
  );
  const endPart = new Blob([`\r\n--${boundary}--`], { type: 'text/plain' });
  const body = new Blob([metaPart, blob, endPart]);

  const url = existingFileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${existingFileId}?uploadType=multipart&fields=id,name,mimeType,modifiedTime,size,webViewLink`
    : `https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime,size,webViewLink`;

  const res = await driveFetch(url, accessToken, {
    method: existingFileId ? 'PATCH' : 'POST',
    headers: {
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body,
  });

  return (await res.json()) as DriveFileItem;
}

export async function downloadDriveFileText(
  accessToken: string,
  fileId: string
): Promise<string> {
  const res = await driveFetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    accessToken
  );
  return res.text();
}

export async function downloadDriveFileToBrowser(
  accessToken: string,
  fileId: string,
  fileName: string
): Promise<void> {
  const res = await driveFetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    accessToken
  );
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function deleteDriveFile(accessToken: string, fileId: string): Promise<void> {
  await driveFetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, accessToken, {
    method: 'DELETE',
  });
}
