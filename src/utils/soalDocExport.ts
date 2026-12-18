import { CHAPTER_TITLES } from '../data/kurikulumMerdekaTP';
import { ExamPackage, SchoolSettings } from '../types/pai';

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

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function downloadSoalDoc(
  pkg: ExamPackage,
  settings: SchoolSettings,
  includeAnswerKey = false
): void {
  const questionsHtml = pkg.items
    .map((item, idx) => {
      const optionsHtml = item.options
        .map(
          (opt, oIdx) =>
            `<div style="margin:2px 0 2px 20px;"><strong>${OPTION_LETTERS[oIdx] || oIdx + 1}.</strong> ${escapeHtml(
              opt
            )}</div>`
        )
        .join('');

      const keyLine = includeAnswerKey
        ? `<div style="margin:4px 0 0 20px;font-size:10pt;color:#0f766e;"><em>Kunci: ${
            OPTION_LETTERS[item.correctIndex] || 'A'
          } · Bab ${item.bab} (${escapeHtml(item.kodeTp)})${
            item.explanation ? ` — ${escapeHtml(item.explanation)}` : ''
          }</em></div>`
        : '';

      return `
        <div style="margin-bottom:12px;page-break-inside:avoid;">
          <div><strong>${idx + 1}.</strong> ${nl2brEscaped(item.question)}</div>
          ${optionsHtml}
          ${keyLine}
        </div>
      `;
    })
    .join('');

  const keyPageHtml = includeAnswerKey
    ? `
      <div style="page-break-before:always;"></div>
      <div style="font-size:12pt;font-weight:bold;color:#0c4a6e;margin-bottom:8px;">
        KUNCI JAWABAN &amp; KISI-KISI SOAL — KELAS ${pkg.kelas} ${
        pkg.mode === 'formatif' && pkg.bab
          ? `BAB ${pkg.bab} (SEMESTER ${pkg.semester})`
          : `SEMESTER ${pkg.semester}`
      }
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:10pt;">
        <thead>
          <tr style="background:#0c4a6e;color:#ffffff;">
            <th style="border:1px solid #94a3b8;padding:5px;width:42px;">No</th>
            <th style="border:1px solid #94a3b8;padding:5px;width:65px;">Bab</th>
            <th style="border:1px solid #94a3b8;padding:5px;width:75px;">Kode TP</th>
            <th style="border:1px solid #94a3b8;padding:5px;width:85px;">Level</th>
            <th style="border:1px solid #94a3b8;padding:5px;">Lingkup Materi</th>
            <th style="border:1px solid #94a3b8;padding:5px;width:55px;">Kunci</th>
          </tr>
        </thead>
        <tbody>
          ${pkg.items
            .map(
              (item, idx) => `
            <tr>
              <td style="border:1px solid #cbd5e1;padding:4px;text-align:center;">${idx + 1}</td>
              <td style="border:1px solid #cbd5e1;padding:4px;text-align:center;">Bab ${item.bab}</td>
              <td style="border:1px solid #cbd5e1;padding:4px;text-align:center;">${escapeHtml(item.kodeTp)}</td>
              <td style="border:1px solid #cbd5e1;padding:4px;text-align:center;">${escapeHtml(item.difficulty)}</td>
              <td style="border:1px solid #cbd5e1;padding:4px;">${escapeHtml(
                CHAPTER_TITLES[pkg.kelas][item.bab] || `Bab ${item.bab}`
              )}</td>
              <td style="border:1px solid #cbd5e1;padding:4px;text-align:center;font-weight:bold;">${
                OPTION_LETTERS[item.correctIndex] || 'A'
              }</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    `
    : '';

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="id">
<head><meta charset="utf-8"><title>${escapeHtml(pkg.title)} Kelas ${pkg.kelas}</title></head>
<body style="font-family:'Calibri','Arial',sans-serif;font-size:11pt;color:#0f172a;line-height:1.4;">
  <table style="width:100%;border-collapse:collapse;border-bottom:2px solid #0c4a6e;margin-bottom:10px;">
    <tr>
      <td style="padding-bottom:6px;">
        <div style="font-size:13pt;font-weight:bold;color:#0c4a6e;">
          ${escapeHtml(pkg.title.toUpperCase())}
        </div>
        <div style="font-size:10.5pt;font-weight:bold;">
          ${escapeHtml(settings.schoolName || '[NAMA SEKOLAH DASAR]')}
        </div>
        <div style="font-size:10pt;color:#334155;">
          Mata Pelajaran: ${escapeHtml(settings.subjectName)} · Tahun Pelajaran ${escapeHtml(settings.academicYear)}
        </div>
      </td>
      <td style="text-align:right;vertical-align:top;font-size:10pt;color:#334155;padding-bottom:6px;">
        <strong>Kelas ${pkg.kelas} · ${
    pkg.mode === 'formatif' && pkg.bab ? `Bab ${pkg.bab} (Smt ${pkg.semester})` : `Semester ${pkg.semester}`
  }</strong><br/>
        Jumlah Soal: ${pkg.items.length} Pilihan Ganda<br/>
        Waktu: ${escapeHtml(pkg.timeAllocation)}
      </td>
    </tr>
  </table>

  <table style="width:100%;border-collapse:collapse;margin-bottom:10px;font-size:10.5pt;">
    <tr>
      <td style="width:55%;padding:4px 6px;border:1px solid #cbd5e1;"><strong>Nama Lengkap:</strong> .....................................................</td>
      <td style="width:45%;padding:4px 6px;border:1px solid #cbd5e1;"><strong>Kelas / No. Absen:</strong> ${pkg.kelas} .... / ......</td>
    </tr>
  </table>

  <div style="background:#f8fafc;border:1px solid #cbd5e1;padding:7px 10px;margin-bottom:12px;font-size:10pt;">
    <strong>Petunjuk Umum:</strong><br/>
    ${nl2brEscaped(pkg.instructions)}
  </div>

  <div>
    ${questionsHtml}
  </div>

  ${keyPageHtml}

  <div style="margin-top:14px;font-size:8.5pt;color:#64748b;text-align:right;">
    Guru PAI: ${escapeHtml(settings.teacherName || '-')} · Dibuat oleh SITTI MAHDALENA,S.Pd.Gr
  </div>
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download =
    pkg.mode === 'formatif' && pkg.bab
      ? `Bank_Soal_Formatif_PAI_Kelas${pkg.kelas}_Bab${pkg.bab}_${pkg.items.length}PG.doc`
      : `Bank_Soal_SAS_PAI_Kelas${pkg.kelas}_Smt${pkg.semester}_${pkg.items.length}PG.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
