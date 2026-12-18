import {
  ChapterLearningKit,
  KelasLevel,
  LkpdTaskItem,
  MeetingNumber,
  MeetingPlan,
  TujuanPembelajaran,
} from '../types/pai';
import { CHAPTER_TITLES } from './kurikulumMerdekaTP';

export function getLearningKitKey(kelas: KelasLevel, bab: number): string {
  return `${kelas}-${bab}`;
}

export function getBabTPs(
  tpList: TujuanPembelajaran[],
  kelas: KelasLevel,
  bab: number
): TujuanPembelajaran[] {
  return tpList
    .filter((tp) => tp.kelas === kelas && tp.bab === bab)
    .sort((a, b) => a.kodeTp.localeCompare(b.kodeTp));
}

type TopicDomain = 'quran' | 'akidah' | 'akhlak' | 'fikih' | 'tarikh';

function detectDomain(title: string, desc: string): TopicDomain {
  const hay = `${title} ${desc}`.toLowerCase();
  if (
    /hijaiah|harakat|tanwin|surah|q\.s\.|al-qur|al-fatihah|al-ikhlas|an-nas|al-falaq|al-kautsar|al-‘alaq|al-hujurat|at-tin|al-ma’un|ad-duha|al-a’la|hadis|basmalah|hamdalah|tajwid|tartil/.test(
      hay
    )
  ) {
    return 'quran';
  }
  if (
    /rukun iman|asmaulhusna|allah|malaikat|kitab|rasul|hari akhir|qada|qadar|iman|sifat wajib|ar-rahman|ar-rahim/.test(
      hay
    )
  ) {
    return 'akidah';
  }
  if (
    /rukun islam|syahadat|wudu|salat|shalat|puasa|zakat|infak|sedekah|haji|kurban|halal|haram|bersih|balig|azan|ikamah|zikir/.test(
      hay
    )
  ) {
    return 'fikih';
  }
  if (/nabi |rasul panutan|kisah|hijrah|madinah|fathu makkah|khulafaurasyidin|khalifah|abu bakar|umar|utsman|ali/.test(hay)) {
    return 'tarikh';
  }
  return 'akhlak';
}

function getDalilHint(domain: TopicDomain, title: string, kelas: KelasLevel): string {
  const lower = title.toLowerCase();
  if (lower.includes('al-fatihah')) {
    return 'Q.S. Al-Fatihah (1:1–7) — Ummul Qur’an dan bacaan wajib dalam setiap rakaat salat.';
  }
  if (lower.includes('al-ikhlas')) {
    return 'Q.S. Al-Ikhlas (112:1–4) — "Qul huwallāhu aḥad" (Katakanlah: Dialah Allah, Yang Maha Esa).';
  }
  if (lower.includes('basmalah') || lower.includes('hamdalah')) {
    return 'Bismillāhir-raḥmānir-raḥīm (memulai kebaikan) & Alḥamdulillāhi rabbil-‘ālamīn (bersyukur atas nikmat Allah).';
  }
  if (lower.includes('al-hujurat')) {
    return 'Q.S. Al-Hujurat/49:13 — Allah menciptakan manusia bersuku-suku dan berbangsa-bangsa agar saling mengenal (lita‘ārafū).';
  }
  if (lower.includes('at-tin')) {
    return 'Q.S. At-Tin/95:4 — Sungguh, Kami telah menciptakan manusia dalam bentuk yang sebaik-baiknya.';
  }
  if (lower.includes('al-ma’un') || lower.includes("al-ma'un")) {
    return 'Q.S. Al-Ma’un/107:1–7 — Pentingnya menyayangi anak yatim, memberi makan orang miskin, dan ikhlas beribadah.';
  }
  if (lower.includes('ad-duha')) {
    return 'Q.S. Ad-Duha/93:1–11 — Jangan berputus asa dari rahmat Allah Swt., sayangi anak yatim dan syukuri nikmat-Nya.';
  }
  if (lower.includes('al-a’la') || lower.includes("al-a'la")) {
    return 'Q.S. Al-A’la/87:1 — "Sabbiḥisma rabbikal-a‘lā" (Sucikanlah nama Tuhanmu Yang Mahatinggi).';
  }
  if (lower.includes('al-‘alaq') || lower.includes("al-'alaq")) {
    return 'Q.S. Al-‘Alaq/96:1–5 — "Iqra’ bismi rabbikallażī khalaq" (Bacalah dengan menyebut nama Tuhanmu yang menciptakan).';
  }

  switch (domain) {
    case 'quran':
      return `Pembiasaan membaca dan memahami pesan Al-Qur’an / Hadis pada materi "${title}" (Kelas ${kelas}).`;
    case 'akidah':
      return 'Q.S. Al-Hashr/59:24 & Hadis Rukun Iman — Mengimani Allah Swt. dan ketetapan-Nya dengan hati, lisan, dan perbuatan.';
    case 'fikih':
      return 'Hadis tentang Rukun Islam & Tata Cara Ibadah — "Salatlah sebagaimana kalian melihatku salat" (HR. Bukhari).';
    case 'tarikh':
      return 'Q.S. Al-Ahzab/33:21 — Sungguh pada diri Rasulullah saw. terdapat suri teladan yang baik bagi umat Islam.';
    default:
      return 'Hadis Akhlak Mulia — "Sesungguhnya aku diutus hanya untuk menyempurnakan akhlak yang mulia" (HR. Ahmad).';
  }
}

function getPhaseFocus(kelas: KelasLevel, pertemuan: MeetingNumber): string {
  if (kelas <= 2) {
    if (pertemuan === 1) return 'Mengenal konsep dasar melalui pengamatan gambar, pelafalan bersama, dan tanya jawab sederhana.';
    if (pertemuan === 2) return 'Berlatih melafalkan, meniru, atau mempraktikkan langsung materi secara terbimbing.';
    return 'Membiasakan sikap baik dalam keseharian dan menyimpulkan pelajaran dengan kalimat sederhana.';
  }
  if (kelas <= 4) {
    if (pertemuan === 1) return 'Memahami konsep inti, dalil/ketentuan dasar, dan mengidentifikasi contoh nyata di lingkungan sekitar.';
    if (pertemuan === 2) return 'Menganalisis penerapan materi, berdiskusi kelompok, dan berlatih keterampilan praktik.';
    return 'Merefleksikan hikmah pembelajaran, menampilkan unjuk kerja, dan membiasakan perilaku terpuji.';
  }
  if (pertemuan === 1) return 'Mengkaji konsep utama, dalil naqli, serta makna mendalam sesuai Capaian Pembelajaran Fase C.';
  if (pertemuan === 2) return 'Mengaitkan pemahaman materi dengan pemecahan masalah kehidupan sehari-hari dan praktik langsung.';
  return 'Menyajikan kesimpulan, refleksi sikap, dan komitmen pengamalan nilai keislaman secara mandiri.';
}

function buildMeetingRingkasan(
  kelas: KelasLevel,
  bab: number,
  babTitle: string,
  pertemuan: MeetingNumber,
  assignedTPs: TujuanPembelajaran[],
  domain: TopicDomain
): { judulPertemuan: string; ringkasanMateri: string; poinPenting: string[] } {
  const mainTp = assignedTPs[0];
  const stageLabel =
    pertemuan === 1
      ? 'Pengenalan & Pemahaman Konsep'
      : pertemuan === 2
      ? 'Pendalaman, Latihan & Praktik'
      : 'Penguatan Sikap, Refleksi & Evaluasi';

  const judulPertemuan = `Pertemuan ${pertemuan}: ${stageLabel} — ${babTitle}`;

  const domainNote: Record<TopicDomain, string> = {
    quran:
      pertemuan === 1
        ? 'Peserta didik mengenali bunyi huruf/bacaan, makharijul huruf, serta makna umum ayat atau kalimat tayyibah secara bertahap.'
        : pertemuan === 2
        ? 'Peserta didik berlatih membaca/melafalkan secara tartil, menulis/menyalin dengan rapi, dan menelaah pesan pokok bacaan.'
        : 'Peserta didik mendemonstrasikan hafalan/bacaan secara percaya diri dan membiasakan pengamalannya setiap hari.',
    akidah:
      pertemuan === 1
        ? 'Peserta didik memahami arti pokok keimanan/Asmaulhusna serta bukti nyata kebesaran Allah Swt. di alam sekitar.'
        : pertemuan === 2
        ? 'Peserta didik mengidentifikasi contoh sikap yang mencerminkan keyakinan tersebut di rumah, sekolah, dan masyarakat.'
        : 'Peserta didik menyimpulkan hikmah beriman dan membuat komitmen perilaku baik dalam kehidupan sehari-hari.',
    fikih:
      pertemuan === 1
        ? 'Peserta didik mengenal pengertian, syarat, rukun, dan ketentuan dasar ibadah yang dipelajari pada bab ini.'
        : pertemuan === 2
        ? 'Peserta didik mempelajari urutan tata cara pelaksanaan ibadah secara tertib melalui simulasi dan praktik terbimbing.'
        : 'Peserta didik mengevaluasi ketepatan gerakan/ketentuan ibadah dan membiasakan pelaksanaannya secara disiplin.',
    tarikh:
      pertemuan === 1
        ? 'Peserta didik menyimak latar belakang dan alur kisah keteladanan nabi/rasul/khulafaurasyidin secara runtut.'
        : pertemuan === 2
        ? 'Peserta didik menggali sifat-sifat mulia dan nilai perjuangan tokoh teladan dalam peristiwa sejarah Islam.'
        : 'Peserta didik menceritakan kembali hikmah kisah dengan bahasanya sendiri dan meneladaninya di lingkungan sekolah.',
    akhlak:
      pertemuan === 1
        ? 'Peserta didik memahami pengertian akhlak terpuji, manfaatnya bagi diri sendiri, serta dampaknya bagi kerukunan sesama.'
        : pertemuan === 2
        ? 'Peserta didik membedakan contoh perilaku terpuji dan tercela melalui studi kasus sederhana yang dekat dengan dunia siswa.'
        : 'Peserta didik membiasakan sikap santun, peduli, dan bertanggung jawab sebagai cerminan pelajar muslim berakhlak mulia.',
  };

  const ringkasanMateri = [
    `Pada Bab ${bab} (${babTitle}) Pertemuan ke-${pertemuan} untuk Kelas ${kelas} SD, fokus pembelajaran diarahkan pada pencapaian ${
      assignedTPs.map((t) => `TP ${t.kodeTp}`).join(', ') || `materi pokok Bab ${bab}`
    }.`,
    `${getPhaseFocus(kelas, pertemuan)} ${domainNote[domain]}`,
    mainTp
      ? `Inti pemahaman yang perlu dikuasai siswa: ${mainTp.deskripsi}`
      : `Siswa memahami dan mempraktikkan nilai utama pada ${babTitle}.`,
  ].join('\n\n');

  const poinPenting: string[] = [
    mainTp ? `Target Utama (${mainTp.kodeTp}): ${mainTp.deskripsi}` : `Memahami pokok bahasan ${babTitle}.`,
    pertemuan === 1
      ? `Penguasaan konsep dasar dan istilah penting pada materi "${babTitle}".`
      : pertemuan === 2
      ? `Penerapan langsung dan latihan keterampilan/praktik sesuai arahan guru.`
      : `Pembiasaan sikap positif dan evaluasi pemahaman siswa pada akhir sub-materi.`,
    `Keterkaitan nilai Profil Pelajar Pancasila & Rahmatan lil ‘Alamin dalam kehidupan di rumah dan sekolah.`,
  ];

  return { judulPertemuan, ringkasanMateri, poinPenting };
}

function buildLkpdTasksForMeeting(
  kelas: KelasLevel,
  babTitle: string,
  pertemuan: MeetingNumber,
  assignedTPs: TujuanPembelajaran[],
  domain: TopicDomain
): LkpdTaskItem[] {
  const tpRef = assignedTPs[0]?.kodeTp || `TP-${pertemuan}`;
  const tpDesc = assignedTPs[0]?.deskripsi || `Memahami materi ${babTitle}`;
  const isLowerGrade = kelas <= 2;

  if (pertemuan === 1) {
    return [
      {
        id: `t-${pertemuan}-1`,
        type: 'pilihan_ganda',
        prompt: isLowerGrade
          ? `Sesuai pelajaran "${babTitle}" (${tpRef}), sikap manakah yang paling benar kita lakukan sebagai anak saleh?`
          : `Berdasarkan materi "${babTitle}" (${tpRef}), pernyataan manakah yang paling sesuai dengan tujuan pembelajaran "${tpDesc}"?`,
        options: [
          `A. Memahami dan mengamalkan ajaran "${babTitle}" dengan senang hati`,
          'B. Mengabaikan nasihat guru dan orang tua saat belajar',
          'C. Malas berlatih dan tidak mau bekerja sama dengan teman',
        ],
        answerKey: 'A',
      },
      {
        id: `t-${pertemuan}-2`,
        type: 'isian',
        prompt: isLowerGrade
          ? `Tuliskan 2 hal penting yang kamu pelajari hari ini tentang "${babTitle}"!`
          : `Jelaskan dengan bahasamu sendiri inti materi pada Pertemuan 1 tentang "${babTitle}" sesuai ${tpRef}!`,
        answerKey: `Sesuai ringkasan materi ${babTitle} dan ${tpRef}.`,
      },
      {
        id: `t-${pertemuan}-3`,
        type: 'refleksi',
        prompt:
          domain === 'quran'
            ? `Bagaimana perasaanmu saat belajar membaca/mengenal materi "${babTitle}" hari ini? Beri tanda centang (✓) dan tulis alasan singkatmu!`
            : `Berikan 1 contoh kebiasaan baik di rumah yang berkaitan dengan "${babTitle}" yang akan kamu lakukan mulai hari ini!`,
        answerKey: 'Penilaian kesungguhan dan kesesuaian contoh perilaku siswa.',
      },
    ];
  }

  if (pertemuan === 2) {
    return [
      {
        id: `t-${pertemuan}-1`,
        type: 'isian',
        prompt:
          domain === 'fikih'
            ? `Sebutkan urutan atau ketentuan penting yang harus diperhatikan saat melaksanakan materi "${babTitle}" (${tpRef})!`
            : isLowerGrade
            ? `Lengkapilah pernyataan berikut sesuai pelajaran "${babTitle}": Kita harus membiasakan sikap __________ karena Allah Swt. mencintai anak yang __________.`
            : `Analisislah 2 contoh penerapan materi "${babTitle}" (${tpRef}) di lingkungan sekolah atau rumah!`,
        answerKey: `Menyebutkan minimal 2 ketentuan/contoh yang benar terkait ${babTitle}.`,
      },
      {
        id: `t-${pertemuan}-2`,
        type: 'praktik',
        prompt:
          domain === 'quran'
            ? `Aktivitas Praktik (${tpRef}): Lafalkan / bacalah bagian materi "${babTitle}" di hadapan guru atau teman kelompok dengan tartil, lalu tuliskan kembali 1 bagian penting secara rapi pada kolom LKPD!`
            : domain === 'fikih'
            ? `Aktivitas Praktik (${tpRef}): Praktikkan tata cara pada materi "${babTitle}" secara tertib sesuai bimbingan guru, lalu catat hasil pengamatanmu!`
            : `Aktivitas Kelompok / Praktik (${tpRef}): Diskusikan bersama teman sebangkumu bagaimana cara mempraktikkan "${tpDesc}", lalu tuliskan hasil diskusimu!`,
        answerKey: 'Dinilai berdasarkan ketepatan praktik, keberanian, dan kerapian hasil kerja.',
      },
      {
        id: `t-${pertemuan}-3`,
        type: 'pilihan_ganda',
        prompt: `Jika ada teman yang belum memahami materi "${babTitle}", sikap kita sebaiknya adalah ....`,
        options: [
          'A. Menertawakannya di depan kelas',
          'B. Membantu dan mengajaknya berlatih bersama dengan ramah',
          'C. Membiarkannya saja tanpa peduli',
        ],
        answerKey: 'B',
      },
    ];
  }

  // Pertemuan 3: Penguatan, Refleksi & Evaluasi TP
  return [
    {
      id: `t-${pertemuan}-1`,
      type: 'isian',
      prompt: isLowerGrade
        ? `Tuliskan kesimpulan sederhana dari pelajaran "${babTitle}" yang sudah kita pelajari selama 3 pertemuan!`
        : `Buatlah ringkasan kesimpulan (3–4 kalimat) mengenai "${babTitle}" berdasarkan ${tpRef}: ${tpDesc}`,
      answerKey: `Kesimpulan mencakup pokok materi ${babTitle} dan hikmahnya.`,
    },
    {
      id: `t-${pertemuan}-2`,
      type: 'praktik',
      prompt:
        domain === 'tarikh'
          ? `Unjuk Kerja (${tpRef}): Ceritakan kembali secara singkat kisah keteladanan dari materi "${babTitle}" dan sebutkan 2 sifat teladan yang dapat kamu tiru!`
          : `Unjuk Kerja / Evaluasi (${tpRef}): Tunjukkan kemampuan terbaikmu sesuai target "${tpDesc}" di depan kelas atau dalam lembar tugas ini!`,
      answerKey: 'Unjuk kerja sesuai rubrik ketuntasan KKTP.',
    },
    {
      id: `t-${pertemuan}-3`,
      type: 'refleksi',
      prompt: `Refleksi Diri: Tuliskan 1 janji kebaikan yang akan kamu biasakan setiap hari setelah mempelajari Bab "${babTitle}"!`,
      answerKey: 'Siswa menuliskan komitmen sikap positif yang realistis.',
    },
  ];
}

export function generateMeetingPlanFromTP(
  kelas: KelasLevel,
  bab: number,
  pertemuan: MeetingNumber,
  babTPs: TujuanPembelajaran[],
  existingDate = ''
): MeetingPlan {
  const babTitle = CHAPTER_TITLES[kelas][bab] || `Bab ${bab}`;

  // Distribute Bab TPs across the 3 meetings cleanly
  let assignedTPs: TujuanPembelajaran[] = [];
  if (babTPs.length >= 3) {
    if (pertemuan === 1) assignedTPs = [babTPs[0]];
    else if (pertemuan === 2) assignedTPs = [babTPs[1]];
    else assignedTPs = babTPs.slice(2);
  } else if (babTPs.length === 2) {
    if (pertemuan === 1) assignedTPs = [babTPs[0]];
    else if (pertemuan === 2) assignedTPs = [babTPs[1]];
    else assignedTPs = babTPs;
  } else if (babTPs.length === 1) {
    assignedTPs = [babTPs[0]];
  }

  const combinedDesc = assignedTPs.map((t) => t.deskripsi).join(' ');
  const domain = detectDomain(babTitle, combinedDesc);
  const { judulPertemuan, ringkasanMateri, poinPenting } = buildMeetingRingkasan(
    kelas,
    bab,
    babTitle,
    pertemuan,
    assignedTPs,
    domain
  );

  const linkedTpCodes = assignedTPs.map((t) => t.kodeTp);
  const tujuanKegiatan =
    assignedTPs.length > 0
      ? assignedTPs.map((t) => `• (${t.kodeTp}) ${t.deskripsi}`).join('\n')
      : `• Memahami dan mengamalkan materi "${babTitle}" pada pertemuan ke-${pertemuan}.`;

  return {
    pertemuan,
    tanggal: existingDate,
    judulPertemuan,
    ringkasanMateri,
    poinPenting,
    ayatAtauDalil: getDalilHint(domain, babTitle, kelas),
    lkpd: {
      title: `LKPD Pertemuan ${pertemuan} — ${babTitle}`,
      linkedTpCodes,
      alokasiWaktu: kelas <= 2 ? '3 x 35 menit (1 Pertemuan)' : '4 x 35 menit (1 Pertemuan)',
      petunjuk:
        kelas <= 2
          ? '1. Bacalah basmalah sebelum mulai mengerjakan.\n2. Dengarkan penjelasan Ibu/Bapak Guru dengan saksama.\n3. Kerjakan soal dengan rapi dan jujur, lalu periksa kembali.'
          : '1. Berdoalah sebelum mengerjakan LKPD ini.\n2. Pahami Tujuan Pembelajaran (TP) dan Ringkasan Materi terlebih dahulu.\n3. Kerjakan setiap aktivitas secara mandiri atau diskusi dengan jujur dan teliti.',
      tujuanKegiatan,
      tasks: buildLkpdTasksForMeeting(kelas, babTitle, pertemuan, assignedTPs, domain),
      rubrikSingkat:
        'Skor Maksimal 100 · Sangat Baik (86–100): Memahami konsep & praktik sangat tepat · Baik (70–85): Tuntas sesuai KKTP · Perlu Bimbingan (<70): Pendampingan ulang.',
    },
  };
}

export function generateDefaultLearningKit(
  kelas: KelasLevel,
  bab: number,
  tpList: TujuanPembelajaran[]
): ChapterLearningKit {
  const babTPs = getBabTPs(tpList, kelas, bab);
  return {
    meetings: [
      generateMeetingPlanFromTP(kelas, bab, 1, babTPs),
      generateMeetingPlanFromTP(kelas, bab, 2, babTPs),
      generateMeetingPlanFromTP(kelas, bab, 3, babTPs),
    ],
    updatedAt: '',
  };
}
