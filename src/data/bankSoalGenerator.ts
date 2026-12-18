import {
  BankSoalItem,
  ExamPackage,
  KelasLevel,
  SemesterNumber,
  SoalDifficulty,
  TujuanPembelajaran,
} from '../types/pai';
import { LOWER_BANK_SEEDS } from './bankSoalLower';
import { UPPER_BANK_SEEDS } from './bankSoalUpper';
import { CHAPTER_TITLES, SEMESTER_BABS } from './kurikulumMerdekaTP';

export const REQUIRED_SOAL_COUNT: Record<KelasLevel, number> = {
  1: 10,
  2: 20,
  3: 30,
  4: 40,
  5: 40,
  6: 40,
};

export const REQUIRED_FORMATIF_COUNT: Record<KelasLevel, number> = {
  1: 5,
  2: 10,
  3: 20,
  4: 25,
  5: 30,
  6: 30,
};

export const OPTION_COUNT_BY_KELAS: Record<KelasLevel, number> = {
  1: 3,
  2: 3,
  3: 4,
  4: 4,
  5: 4,
  6: 4,
};

export function getBankSoalKey(kelas: KelasLevel, semester: SemesterNumber): string {
  return `${kelas}-${semester}`;
}

export function getFormatifSoalKey(kelas: KelasLevel, bab: number): string {
  return `${kelas}-${bab}`;
}

function withRotatedAnswer(
  correctOption: string,
  distractors: string[],
  optCount: number,
  targetCorrectIndex: number
): { options: string[]; correctIndex: number } {
  const safeCorrectIdx = targetCorrectIndex % optCount;
  const pool = distractors.slice(0, optCount - 1);
  while (pool.length < optCount - 1) {
    pool.push('Tidak sesuai ajaran Islam');
  }
  const options: string[] = [];
  let dCursor = 0;
  for (let i = 0; i < optCount; i++) {
    if (i === safeCorrectIdx) {
      options.push(correctOption);
    } else {
      options.push(pool[dCursor++]);
    }
  }
  return { options, correctIndex: safeCorrectIdx };
}

function lowerFirst(str: string): string {
  if (!str) return '';
  return str.charAt(0).toLowerCase() + str.slice(1);
}

function buildTpFormatifItem(
  kelas: KelasLevel,
  bab: number,
  babTitle: string,
  tp: TujuanPembelajaran,
  variantIdx: number
): Omit<BankSoalItem, 'id'> {
  const optCount = OPTION_COUNT_BY_KELAS[kelas];
  const tpClean = tp.deskripsi.replace(/\.$/, '');
  const tpLower = lowerFirst(tpClean);
  const semester: SemesterNumber = bab <= 5 ? 1 : 2;

  interface Blueprint {
    difficulty: SoalDifficulty;
    question: string;
    correct: string;
    distractors: string[];
    explanation: string;
  }

  const blueprints: Blueprint[] = [
    {
      difficulty: 'Mudah',
      question: `Pada pembelajaran Bab ${bab} "${babTitle}", tujuan utama sesuai TP ${tp.kodeTp} adalah peserta didik mampu ${tpLower}. Sikap yang mencerminkan ketercapaian tujuan tersebut adalah ....`,
      correct: 'Memahami materi dengan sungguh-sungguh dan mengamalkannya setiap hari',
      distractors: [
        'Sekadar menghafal judul bab tanpa memahami isinya',
        'Menunda belajar hingga akhir semester saja',
        'Mengabaikan penjelasan guru di kelas',
      ],
      explanation: `Sesuai TP ${tp.kodeTp}: ${tp.deskripsi}`,
    },
    {
      difficulty: 'Sedang',
      question: `Perhatikan pernyataan berikut terkait materi "${babTitle}":\n1) Menyimak penjelasan materi dengan tertib\n2) Membiasakan pengamalan di rumah dan sekolah\n3) Menertawakan teman yang masih berlatih\n4) Bersikap santun dan rendah hati\n\nPernyataan yang tepat sesuai TP ${tp.kodeTp} adalah nomor ....`,
      correct: '1, 2, dan 4',
      distractors: ['1, 2, dan 3', '2, 3, dan 4', '1, 3, dan 4'],
      explanation: `Pernyataan 1, 2, dan 4 selaras dengan target TP ${tp.kodeTp}.`,
    },
    {
      difficulty: 'Sedang',
      question: `Saat belajar kelompok membahas Bab ${bab} "${babTitle}", perilaku siswa yang sesuai dengan target ${tp.kodeTp} (${tpClean}) adalah ....`,
      correct: 'Bekerja sama dengan tertib dan saling membantu memahami pelajaran',
      distractors: [
        'Bermain sendiri dan mengganggu teman sekelompok',
        'Membiarkan hanya satu teman yang mengerjakan tugas',
        'Mengobrol di luar topik pelajaran',
      ],
      explanation: `Kerja sama dan ketertiban mendukung penguasaan TP ${tp.kodeTp}.`,
    },
    {
      difficulty: 'Sukar',
      question: `Fatimah telah selesai mempelajari Bab ${bab} "${babTitle}". Ia merasakan keimanannya bertambah dan perilakunya semakin santun. Hal ini membuktikan bahwa ia berhasil mengamalkan ....`,
      correct: `Nilai-nilai utama pada Bab ${bab} (${babTitle})`,
      distractors: [
        'Kebiasaan menunda-nunda kebaikan',
        'Sikap acuh tak acuh terhadap sesama',
        'Perilaku menyombongkan diri di depan teman',
      ],
      explanation: `Tujuan akhir pembelajaran PAI adalah pengamalan akhlak mulia dalam keseharian.`,
    },
    {
      difficulty: 'Mudah',
      question: `Lingkup materi yang dipelajari peserta didik Kelas ${kelas} pada Bab ${bab} Semester ${semester} berjudul ....`,
      correct: babTitle,
      distractors: [
        'Pengenalan Bangun Ruang Sisi Datar',
        'Tata Cara Olahraga Bela Diri',
        'Sejarah Kerajaan Nusantara Kuno',
      ],
      explanation: `Bab ${bab} Kelas ${kelas} membahas "${babTitle}".`,
    },
    {
      difficulty: 'Sedang',
      question: `Dalam kehidupan di rumah bersama orang tua dan saudara, penerapan materi "${babTitle}" sesuai TP ${tp.kodeTp} dapat diwujudkan dengan cara ....`,
      correct: 'Mempraktikkan ajaran kebaikan tersebut dengan ikhlas dan penuh hormat',
      distractors: [
        'Menunggu disuruh berulang kali baru mau berbuat baik',
        'Hanya mempraktikkannya saat ada penilaian guru',
        'Melupakan pelajaran setelah pulang sekolah',
      ],
      explanation: `Pembiasaan di rumah memperkuat karakter sesuai TP ${tp.kodeTp}.`,
    },
    {
      difficulty: 'Sedang',
      question: `Mengapa siswa Kelas ${kelas} perlu mempelajari dan menguasai materi "${babTitle}"?`,
      correct: 'Sebagai pedoman beribadah dan berakhlak mulia sesuai ajaran Islam',
      distractors: [
        'Agar dapat menyombongkan kepintaran kepada teman',
        'Supaya tidak perlu lagi belajar di rumah',
        'Hanya untuk mengisi waktu luang di sekolah',
      ],
      explanation: `PAI & Budi Pekerti membimbing siswa beriman, bertakwa, dan berakhlak mulia.`,
    },
    {
      difficulty: 'Sukar',
      question: `Bila ada teman sebangku yang belum memahami bagian materi "${babTitle}" (${tp.kodeTp}), tindakan terbaik sebagai anak saleh adalah ....`,
      correct: 'Membantunya belajar dengan sabar dan tutur kata yang ramah',
      distractors: [
        'Mengejeknya karena dianggap lambat belajar',
        'Menyembunyikan catatan pelajaran agar ia tidak tahu',
        'Membiarkannya tanpa rasa peduli',
      ],
      explanation: `Tolong-menolong dalam kebaikan merupakan perintah Allah Swt.`,
    },
    {
      difficulty: 'Sedang',
      question: `Sebelum memulai pembelajaran Bab ${bab} "${babTitle}" maupun mengerjakan tugas akhir bab, adab yang dianjurkan bagi siswa muslim adalah ....`,
      correct: 'Membaca basmalah dan berdoa memohon ilmu yang bermanfaat',
      distractors: [
        'Langsung mengerjakan tanpa berdoa',
        'Bercanda hingga guru menegur',
        'Menyontek pekerjaan teman di sebelah',
      ],
      explanation: `Mengawali kegiatan dengan doa membuat belajar lebih tenang dan berkah.`,
    },
    {
      difficulty: 'Sedang',
      question: `Salah satu hambatan yang harus dihindari agar berhasil menguasai TP ${tp.kodeTp} pada materi "${babTitle}" adalah ....`,
      correct: 'Sikap malas berlatih dan tidak mau mendengarkan nasihat guru',
      distractors: [
        'Rajin membaca ulang catatan pelajaran',
        'Bertanya dengan sopan jika ada materi yang belum jelas',
        'Berlatih bersama teman dan orang tua di rumah',
      ],
      explanation: `Kemalasan menghambat penguasaan pengetahuan dan keterampilan.`,
    },
    {
      difficulty: 'Sukar',
      question: `Pada akhir Bab ${bab} "${babTitle}", guru mengadakan penilaian formatif untuk mengetahui ketercapaian TP ${tp.kodeTp}. Sikap jujur saat mengerjakan soal ditunjukkan oleh ....`,
      correct: 'Mengerjakan soal sesuai kemampuan sendiri tanpa menyontek',
      distractors: [
        'Mengintip buku catatan secara diam-diam',
        'Menanyakan kunci jawaban kepada teman',
        'Menyalin seluruh jawaban milik teman',
      ],
      explanation: `Kejujuran dalam evaluasi mencerminkan akhlak pelajar muslim.`,
    },
    {
      difficulty: 'Mudah',
      question: `Dalam kurikulum PAI & Budi Pekerti, pembelajaran materi "${babTitle}" selalu memadukan tiga hal penting, yaitu ....`,
      correct: 'Pemahaman ilmu, keterampilan praktik, dan pembiasaan akhlak terpuji',
      distractors: [
        'Hafalan cepat tanpa praktik',
        'Permainan tanpa tujuan belajar',
        'Nilai angka tanpa perbaikan sikap',
      ],
      explanation: `Kurikulum Merdeka menekankan keseimbangan kognitif, praktik, dan karakter.`,
    },
    {
      difficulty: 'Sedang',
      question: `Rasyid selalu mencatat ringkasan materi "${babTitle}" dengan lengkap dan rapi di bukunya. Kebiasaan Rasyid membantu tercapainya TP ${tp.kodeTp} karena ....`,
      correct: 'Memudahkan dalam mengulang pelajaran dan memperdalam pemahaman',
      distractors: [
        'Membuat tas menjadi lebih berat',
        'Menghabiskan waktu istirahat teman',
        'Menggantikan kewajiban beribadah',
      ],
      explanation: `Mencatat materi membantu daya ingat dan kedisiplinan belajar.`,
    },
    {
      difficulty: 'Sukar',
      question: `Perhatikan kasus berikut: Di halaman sekolah, beberapa siswa mempraktikkan sikap yang bertentangan dengan nilai luhur materi "${babTitle}". Sebagai pelajar yang paham TP ${tp.kodeTp}, sikapmu adalah ....`,
      correct: 'Mengingatkan dengan santun dan memberi contoh perilaku yang benar',
      distractors: [
        'Ikut-ikutan berbuat salah agar dianggap kompak',
        'Memarahi mereka dengan kata-kata kasar',
        'Menyebarkan kesalahan mereka ke seluruh kelas',
      ],
      explanation: `Menasihati dengan hikmah dan keteladanan merupakan adab mulia dalam Islam.`,
    },
    {
      difficulty: 'Sedang',
      question: `Manfaat utama yang dirasakan lingkungan kelas apabila seluruh siswa menerapkan nilai-nilai pada Bab ${bab} "${babTitle}" adalah ....`,
      correct: 'Suasana kelas menjadi rukun, tertib, dan penuh rasa saling menghargai',
      distractors: [
        'Siswa menjadi mudah berselisih paham',
        'Kegiatan belajar terganggu oleh keributan',
        'Setiap siswa hanya mementingkan diri sendiri',
      ],
      explanation: `Pengamalan PAI menciptakan lingkungan belajar yang aman dan damai.`,
    },
    {
      difficulty: 'Mudah',
      question: `Setelah selesai mempelajari seluruh pertemuan pada Bab ${bab} "${babTitle}", ungkapan syukur yang tepat diucapkan adalah ....`,
      correct: 'Alhamdulillahi rabbil ‘alamin',
      distractors: ['Astaghfirullahal ‘azim', 'Innalillahi wa inna ilaihi raji’un', 'La haula wa la quwwata'],
      explanation: `Hamdalah diucapkan sebagai rasa syukur setelah menyelesaikan kebaikan.`,
    },
    {
      difficulty: 'Sedang',
      question: `Keterkaitan antara materi "${babTitle}" (TP ${tp.kodeTp}) dengan dimensi Profil Pelajar Pancasila terutama tercermin pada nilai ....`,
      correct: 'Beriman, bertakwa kepada Tuhan YME, dan berakhlak mulia',
      distractors: [
        'Mengutamakan kepentingan pribadi di atas segalanya',
        'Menolak bekerja sama dengan teman yang berbeda',
        'Bersikap acuh terhadap aturan kelas',
      ],
      explanation: `Dimensi pertama Profil Pelajar Pancasila selaras erat dengan tujuan PAI.`,
    },
    {
      difficulty: 'Sukar',
      question: `Apabila nilai formatif Bab ${bab} "${babTitle}" masih di bawah KKTP, sikap optimis seorang pelajar muslim yang sesuai nilai keteladanan adalah ....`,
      correct: 'Mempelajari ulang materi yang belum dipahami dan berlatih lebih giat',
      distractors: [
        'Menyerah dan tidak mau mengikuti pelajaran PAI lagi',
        'Menyalahkan soal yang dianggap terlalu sulit',
        'Menghindar saat guru memberikan bimbingan remedial',
      ],
      explanation: `Semangat pantang menyerah dan mau memperbaiki diri adalah sikap terpuji.`,
    },
    {
      difficulty: 'Sedang',
      question: `Saat guru membacakan contoh nyata terkait "${babTitle}" di depan kelas, sikap menghargai guru yang benar adalah ....`,
      correct: 'Mendengarkan dengan tenang dan tidak memotong pembicaraan',
      distractors: [
        'Asyik menggambar di buku tulis tanpa menyimak',
        'Berbisik-bisik dengan teman di belakang',
        'Meninggalkan tempat duduk tanpa izin',
      ],
      explanation: `Adab menuntut ilmu dimulai dengan memuliakan dan menyimak guru.`,
    },
    {
      difficulty: 'Sedang',
      question: `Dalam melaksanakan kegiatan praktik atau tugas LKPD Bab ${bab} "${babTitle}", hal yang paling penting untuk dijaga adalah ....`,
      correct: 'Kesungguhan, ketertiban, dan niat ikhlas karena Allah Swt.',
      distractors: [
        'Kecepatan selesai meski hasilnya asal-asalan',
        'Pujian teman semata tanpa peduli kebenaran isi',
        'Mengandalkan hasil kerja teman lain',
      ],
      explanation: `Niat ikhlas dan kesungguhan menjadikan belajar bernilai ibadah.`,
    },
    {
      difficulty: 'Sukar',
      question: `Nadia membiasakan melakukan kebaikan dari Bab ${bab} "${babTitle}" bukan hanya saat dilihat oleh guru atau orang tua, melainkan juga saat sendirian. Sikap Nadia mencerminkan kesadaran bahwa ....`,
      correct: 'Allah Swt. Maha Melihat dan Maha Mengetahui segala amal perbuatan',
      distractors: [
        'Tidak ada yang perlu diketahui oleh siapa pun',
        'Perbuatan baik hanya berlaku di jam sekolah',
        'Kebaikan cukup dilakukan sebulan sekali',
      ],
      explanation: `Kesadaran merasa diawasi Allah (muraqabah) melahirkan keikhlasan dan kejujuran.`,
    },
    {
      difficulty: 'Mudah',
      question: `Sumber utama yang dijadikan landasan kebenaran ajaran Islam termasuk materi "${babTitle}" adalah ....`,
      correct: 'Al-Qur’an dan Hadis Nabi Muhammad saw.',
      distractors: [
        'Cerita fiksi tanpa dasar',
        'Desas-desus di media sosial',
        'Pendapat orang yang tidak bertanggung jawab',
      ],
      explanation: `Al-Qur’an dan Hadis merupakan pedoman hidup utama umat Islam.`,
    },
    {
      difficulty: 'Sedang',
      question: `Sebagai bagian dari penguatan TP ${tp.kodeTp} (${tpClean}), orang tua di rumah dapat mendampingi siswa dengan cara ....`,
      correct: 'Mengingatkan dan memberi teladan pembiasaan baik setiap hari',
      distractors: [
        'Mengerjakan seluruh tugas sekolah anak',
        'Membiarkan anak bermain gawai tanpa batas waktu',
        'Melarang anak berlatih membaca Al-Qur’an',
      ],
      explanation: `Sinergi guru dan orang tua memperkuat keberhasilan pendidikan karakter.`,
    },
    {
      difficulty: 'Sukar',
      question: `Perhatikan daftar perilaku berikut:\n(I) Menjaga ucapan tetap sopan\n(II) Rajin mengulang materi Bab ${bab}\n(III) Suka mengejek kekurangan teman\n(IV) Berdoa sebelum dan sesudah belajar\n\nPerilaku yang TIDAK sesuai dengan tujuan pembelajaran "${babTitle}" adalah ....`,
      correct: 'Nomor (III)',
      distractors: ['Nomor (I)', 'Nomor (II)', 'Nomor (IV)'],
      explanation: `Mengejek kekurangan teman adalah perilaku tercela yang dilarang agama.`,
    },
    {
      difficulty: 'Sedang',
      question: `Ketika menyampaikan kesimpulan materi Bab ${bab} "${babTitle}" di depan kelas, siswa sebaiknya berbicara dengan ....`,
      correct: 'Suara jelas, percaya diri, dan bahasa yang santun',
      distractors: [
        'Berteriak keras agar teman kaget',
        'Nada mengejek teman yang belum tampil',
        'Terburu-buru tanpa memperhatikan isi kalimat',
      ],
      explanation: `Percaya diri dan santun dalam menyampaikan pendapat merupakan bagian dari akhlak terpuji.`,
    },
    {
      difficulty: 'Sedang',
      question: `Komitmen terbaik yang patut dituliskan siswa setelah menuntaskan pembelajaran Bab ${bab} "${babTitle}" (TP ${tp.kodeTp}) adalah ....`,
      correct: 'Terus menjaga istikamah dalam belajar dan berbuat kebaikan',
      distractors: [
        'Berhenti belajar materi agama karena sudah ulangan',
        'Menyimpan buku pelajaran hingga tidak pernah dibuka lagi',
        'Hanya berbuat baik jika diberi hadiah uang',
      ],
      explanation: `Istikamah (konsisten berbuat baik) adalah ciri pelajar muslim sejati.`,
    },
  ];

  const bp = blueprints[variantIdx % blueprints.length];
  const { options, correctIndex } = withRotatedAnswer(
    bp.correct,
    bp.distractors,
    optCount,
    variantIdx + bab
  );

  return {
    bab,
    kodeTp: tp.kodeTp,
    difficulty: bp.difficulty,
    question: bp.question,
    options,
    correctIndex,
    explanation: bp.explanation,
  };
}

export function generateDefaultExamPackage(
  kelas: KelasLevel,
  semester: SemesterNumber,
  tpList: TujuanPembelajaran[]
): ExamPackage {
  const babs = SEMESTER_BABS[semester];
  const targetTotal = REQUIRED_SOAL_COUNT[kelas];
  const perBabQuota = Math.floor(targetTotal / babs.length);
  const optCount = OPTION_COUNT_BY_KELAS[kelas];
  const items: BankSoalItem[] = [];

  babs.forEach((bab, babOrder) => {
    const extraOne = babOrder < targetTotal % babs.length ? 1 : 0;
    const needed = perBabQuota + extraOne;
    const babTitle = CHAPTER_TITLES[kelas][bab] || `Bab ${bab}`;
    const babTPs = tpList
      .filter((t) => t.kelas === kelas && t.bab === bab)
      .sort((a, b) => a.kodeTp.localeCompare(b.kodeTp));

    const seedKey = `${kelas}-${bab}`;
    const seeds = LOWER_BANK_SEEDS[seedKey] || UPPER_BANK_SEEDS[seedKey] || [];
    let addedForBab = 0;

    for (let i = 0; i < seeds.length && addedForBab < needed; i++) {
      const seed = seeds[i];
      const matchedTP = babTPs[seed.tpOffset % Math.max(1, babTPs.length)];
      const normalizedOptions = seed.options.slice(0, optCount);
      while (normalizedOptions.length < optCount) {
        normalizedOptions.push('Semua jawaban benar');
      }
      items.push({
        id: `soal-${kelas}-${semester}-${bab}-${addedForBab + 1}`,
        bab,
        kodeTp: matchedTP?.kodeTp || `${kelas}.${bab}.1`,
        difficulty: seed.difficulty,
        question: seed.question,
        options: normalizedOptions,
        correctIndex: Math.min(seed.correctIndex, optCount - 1),
        explanation: seed.explanation,
      });
      addedForBab++;
    }

    let variantCursor = 0;
    while (addedForBab < needed) {
      const fallbackTp: TujuanPembelajaran = babTPs[variantCursor % Math.max(1, babTPs.length)] || {
        id: `tp-${kelas}-${bab}-1`,
        kelas,
        rombel: 'Semua',
        semester,
        bab,
        lingkupMateri: babTitle,
        kodeTp: `${kelas}.${bab}.1`,
        deskripsi: `Memahami dan mengamalkan materi ${babTitle}.`,
      };
      const built = buildTpFormatifItem(kelas, bab, babTitle, fallbackTp, variantCursor);
      items.push({
        id: `soal-${kelas}-${semester}-${bab}-${addedForBab + 1}`,
        ...built,
      });
      addedForBab++;
      variantCursor++;
    }
  });

  return {
    kelas,
    semester,
    mode: 'sas',
    title: `Asesmen Sumatif Akhir Semester ${semester} (SAS ${semester})`,
    timeAllocation: kelas <= 2 ? '60 Menit' : '90 Menit',
    instructions:
      '1. Berdoalah sebelum mengerjakan soal.\n2. Tuliskan nama lengkap, kelas/rombel, dan nomor urut pada lembar jawaban.\n3. Berilah tanda silang (X) pada huruf jawaban yang paling tepat!\n4. Periksalah kembali jawabanmu sebelum dikumpulkan kepada Bapak/Ibu Guru.',
    items,
    updatedAt: '',
  };
}

export function generateDefaultFormatifPackage(
  kelas: KelasLevel,
  bab: number,
  tpList: TujuanPembelajaran[]
): ExamPackage {
  const semester: SemesterNumber = bab <= 5 ? 1 : 2;
  const targetTotal = REQUIRED_FORMATIF_COUNT[kelas];
  const optCount = OPTION_COUNT_BY_KELAS[kelas];
  const babTitle = CHAPTER_TITLES[kelas][bab] || `Bab ${bab}`;
  const babTPs = tpList
    .filter((t) => t.kelas === kelas && t.bab === bab)
    .sort((a, b) => a.kodeTp.localeCompare(b.kodeTp));

  const seedKey = `${kelas}-${bab}`;
  const seeds = LOWER_BANK_SEEDS[seedKey] || UPPER_BANK_SEEDS[seedKey] || [];
  const items: BankSoalItem[] = [];

  for (let i = 0; i < seeds.length && items.length < targetTotal; i++) {
    const seed = seeds[i];
    const matchedTP = babTPs[seed.tpOffset % Math.max(1, babTPs.length)];
    const normalizedOptions = seed.options.slice(0, optCount);
    while (normalizedOptions.length < optCount) {
      normalizedOptions.push('Semua jawaban benar');
    }
    items.push({
      id: `fmt-${kelas}-${bab}-${items.length + 1}`,
      bab,
      kodeTp: matchedTP?.kodeTp || `${kelas}.${bab}.1`,
      difficulty: seed.difficulty,
      question: seed.question,
      options: normalizedOptions,
      correctIndex: Math.min(seed.correctIndex, optCount - 1),
      explanation: seed.explanation,
    });
  }

  let variantCursor = 0;
  while (items.length < targetTotal) {
    const fallbackTp: TujuanPembelajaran = babTPs[variantCursor % Math.max(1, babTPs.length)] || {
      id: `tp-${kelas}-${bab}-1`,
      kelas,
      rombel: 'Semua',
      semester,
      bab,
      lingkupMateri: babTitle,
      kodeTp: `${kelas}.${bab}.1`,
      deskripsi: `Memahami dan mengamalkan materi ${babTitle}.`,
    };
    const built = buildTpFormatifItem(kelas, bab, babTitle, fallbackTp, variantCursor);
    items.push({
      id: `fmt-${kelas}-${bab}-${items.length + 1}`,
      ...built,
    });
    variantCursor++;
  }

  return {
    kelas,
    semester,
    mode: 'formatif',
    bab,
    title: `Asesmen Formatif Akhir Bab ${bab} — ${babTitle}`,
    timeAllocation: kelas <= 2 ? '35 Menit' : kelas === 3 ? '45 Menit' : '60 Menit',
    instructions:
      '1. Bacalah basmalah sebelum mulai mengerjakan soal formatif akhir bab.\n2. Tuliskan nama lengkap dan nomor absen pada kolom yang tersedia.\n3. Berilah tanda silang (X) pada pilihan jawaban yang paling benar!\n4. Kerjakan dengan jujur dan teliti.',
    items,
    updatedAt: '',
  };
}
