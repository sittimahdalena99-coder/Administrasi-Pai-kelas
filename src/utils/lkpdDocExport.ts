import { CHAPTER_TITLES } from '../data/kurikulumMerdekaTP';
import {
  ChapterLearningKit,
  KelasLevel,
  LkpdQuestionType,
  MeetingPlan,
  RombelLetter,
  SchoolSettings,
} from '../types/pai';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function nl2brEscaped(text: string): string {
  return escapeHtml(text).replace(/\n/g, '<br/>');
}

const TASK_TYPE_LABELS: Record<LkpdQuestionType, string> = {
  pilihan_ganda: 'Pilihan Ganda',
  isian: 'Isian / Uraian',
  praktik: 'Aktivitas Praktik / Kelompok',
  refleksi: 'Refleksi Sikap',
};

function renderMeetingSection(
  meeting: MeetingPlan,
  settings: SchoolSettings,
  kelas: KelasLevel,
  rombel: RombelLetter,
  bab: number,
  includeAnswerKey: boolean
): string {
  const babTitle = CHAPTER_TITLES[kelas][bab] || `Bab ${bab}`;
  const tasksHtml = meeting.lkpd.tasks
    .map((task, idx) => {
      const optionsHtml =
        task.type === 'pilihan_ganda' && task.options && task.options.length > 0
          ? `<div style="margin-top:6px;margin-left:18px;">${task.options
              .map((opt) => `<div style="margin:3px 0;">${escapeHtml(opt)}</div>`)
              .join('')}</div>`
          : `<div style="margin-top:8px;border:1px solid #94a3b8;border-radius:4px;min-height:${
              task.type === 'isian' || task.type === 'praktik' ? '58px' : '44px'
            };padding:6px;background:#ffffff;">&nbsp;</div>`;

      const keyHtml =
        includeAnswerKey && task.answerKey.trim() !== ''
          ? `<div style="margin-top:4px;font-size:10pt;color:#0f766e;"><em>Pedoman/Kunci: ${escapeHtml(
              task.answerKey
            )}</em></div>`
          : '';

      return `
        <div style="margin-bottom:14px;page-break-inside:avoid;">
          <div style="font-weight:bold;">
            ${idx + 1}. [${TASK_TYPE_LABELS[task.type]}]
          </div>
          <div style="margin-top:3px;">${nl2brEscaped(task.prompt)}</div>
          ${optionsHtml}
          ${keyHtml}
        </div>
      `;
    })
    .join('');

  const pointsHtml =
    meeting.poinPenting.length > 0
      ? `<ul style="margin:4px 0 8px 18px;padding:0;">${meeting.poinPenting
          .filter((p) => p.trim() !== '')
          .map((p) => `<li style="margin:2px 0;">${escapeHtml(p)}</li>`)
          .join('')}</ul>`
      : '';

  return `
    <div style="font-family:'Calibri','Arial',sans-serif;font-size:11pt;color:#0f172a;line-height:1.45;">
      <table style="width:100%;border-collapse:collapse;border-bottom:2px solid #0c4a6e;margin-bottom:10px;">
        <tr>
          <td style="padding-bottom:6px;">
            <div style="font-size:13pt;font-weight:bold;color:#0c4a6e;">
              LEMBAR KERJA PESERTA DIDIK (LKPD) — PERTEMUAN ${meeting.pertemuan}
            </div>
            <div style="font-size:10pt;color:#334155;">
              ${escapeHtml(settings.schoolName || '[Nama Sekolah]')} · ${escapeHtml(
    settings.subjectName
  )} · Tahun Pelajaran ${escapeHtml(settings.academicYear)}
            </div>
          </td>
          <td style="text-align:right;vertical-align:top;font-size:9.5pt;color:#475569;padding-bottom:6px;">
            Kelas ${kelas}${rombel} · Bab ${bab}<br/>
            ${escapeHtml(meeting.lkpd.alokasiWaktu || '1 Pertemuan')}
          </td>
        </tr>
      </table>

      <table style="width:100%;border-collapse:collapse;margin-bottom:10px;font-size:10.5pt;">
        <tr>
          <td style="width:50%;padding:4px 6px;border:1px solid #cbd5e1;"><strong>Nama Siswa:</strong> ....................................................</td>
          <td style="width:50%;padding:4px 6px;border:1px solid #cbd5e1;"><strong>Tanggal:</strong> ${
            meeting.tanggal ? escapeHtml(meeting.tanggal) : '....................................'
          }</td>
        </tr>
        <tr>
          <td style="padding:4px 6px;border:1px solid #cbd5e1;"><strong>Bab ${bab}:</strong> ${escapeHtml(babTitle)}</td>
          <td style="padding:4px 6px;border:1px solid #cbd5e1;"><strong>Kode TP:</strong> ${
            meeting.lkpd.linkedTpCodes.length > 0
              ? escapeHtml(meeting.lkpd.linkedTpCodes.join(', '))
              : 'Sesuai Bab'
          }</td>
        </tr>
      </table>

      <div style="background:#f0f9ff;border:1px solid #bae6fd;padding:8px 10px;margin-bottom:10px;">
        <div style="font-weight:bold;color:#0c4a6e;margin-bottom:3px;">A. Tujuan Pembelajaran / Kegiatan</div>
        <div>${nl2brEscaped(meeting.lkpd.tujuanKegiatan)}</div>
      </div>

      <div style="background:#f8fafc;border:1px solid #cbd5e1;padding:8px 10px;margin-bottom:10px;">
        <div style="font-weight:bold;color:#0f172a;margin-bottom:4px;">B. Ringkasan Materi (${escapeHtml(
          meeting.judulPertemuan
        )})</div>
        <div>${nl2brEscaped(meeting.ringkasanMateri)}</div>
        ${pointsHtml}
        ${
          meeting.ayatAtauDalil.trim() !== ''
            ? `<div style="margin-top:6px;font-size:10pt;color:#0f766e;"><strong>Dalil / Pesan Utama:</strong> ${escapeHtml(
                meeting.ayatAtauDalil
              )}</div>`
            : ''
        }
      </div>

      <div style="margin-bottom:10px;font-size:10.5pt;">
        <div style="font-weight:bold;margin-bottom:3px;">C. Petunjuk Pengerjaan</div>
        <div>${nl2brEscaped(meeting.lkpd.petunjuk)}</div>
      </div>

      <div style="margin-bottom:12px;">
        <div style="font-weight:bold;font-size:11pt;margin-bottom:8px;color:#0c4a6e;">D. Tugas &amp; Aktivitas Siswa</div>
        ${tasksHtml}
      </div>

      <table style="width:100%;border-collapse:collapse;margin-top:14px;font-size:10pt;">
        <tr>
          <td style="width:60%;vertical-align:top;padding:6px;border:1px solid #cbd5e1;">
            <strong>Catatan &amp; Nilai Guru:</strong><br/>
            <span style="color:#475569;">${escapeHtml(meeting.lkpd.rubrikSingkat)}</span>
          </td>
          <td style="width:40%;text-align:center;vertical-align:top;padding:6px;border:1px solid #cbd5e1;">
            Guru PAI &amp; Budi Pekerti<br/><br/><br/>
            <strong>${escapeHtml(settings.teacherName || '[Nama Guru PAI]')}</strong><br/>
            ${settings.nip ? `NIP. ${escapeHtml(settings.nip)}` : ''}
          </td>
        </tr>
      </table>

      <div style="margin-top:8px;font-size:8.5pt;color:#64748b;text-align:right;">
        Dibuat oleh SITTI MAHDALENA,S.Pd.Gr
      </div>
    </div>
  `;
}

export function downloadMeetingLkpdDoc(
  meeting: MeetingPlan,
  settings: SchoolSettings,
  kelas: KelasLevel,
  rombel: RombelLetter,
  bab: number,
  includeAnswerKey = false
): void {
  const body = renderMeetingSection(meeting, settings, kelas, rombel, bab, includeAnswerKey);
  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="id">
<head><meta charset="utf-8"><title>LKPD Pertemuan ${meeting.pertemuan}</title></head>
<body>${body}</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `LKPD_PAI_Kelas${kelas}_Bab${bab}_Pertemuan${meeting.pertemuan}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadChapterAllMeetingsDoc(
  kit: ChapterLearningKit,
  settings: SchoolSettings,
  kelas: KelasLevel,
  rombel: RombelLetter,
  bab: number,
  includeAnswerKey = false
): void {
  const sections = kit.meetings
    .map((m, idx) => {
      const content = renderMeetingSection(m, settings, kelas, rombel, bab, includeAnswerKey);
      return idx < kit.meetings.length - 1
        ? `${content}<div style="page-break-after:always;"></div>`
        : content;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="id">
<head><meta charset="utf-8"><title>Materi & LKPD Kelas ${kelas} Bab ${bab}</title></head>
<body>${sections}</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Materi_3Pertemuan_LKPD_PAI_Kelas${kelas}_Bab${bab}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
