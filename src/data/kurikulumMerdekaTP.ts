import { KelasLevel, RombelKey, RombelLetter, SemesterNumber, TujuanPembelajaran } from '../types/pai';

export const KELAS_LIST: KelasLevel[] = [1, 2, 3, 4, 5, 6];
export const ROMBEL_LIST: RombelLetter[] = ['A', 'B', 'C', 'D'];

export const ALL_ROMBEL_KEYS: RombelKey[] = KELAS_LIST.flatMap((k) =>
  ROMBEL_LIST.map((r) => `${k}${r}` as RombelKey)
);

export const SEMESTER_BABS: Record<SemesterNumber, number[]> = {
  1: [1, 2, 3, 4, 5],
  2: [6, 7, 8, 9, 10],
};

export const SEMESTER_MONTHS: Record<SemesterNumber, string[]> = {
  1: ['Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
  2: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni'],
};

export const DEFAULT_BAB_MONTH: Record<number, string> = {
  1: 'Juli',
  2: 'Agustus',
  3: 'September',
  4: 'Oktober',
  5: 'November',
  6: 'Januari',
  7: 'Februari',
  8: 'Maret',
  9: 'April',
  10: 'Mei',
};

export const DEFAULT_SURAHS_BY_KELAS: Record<KelasLevel, Record<SemesterNumber, string[]>> = {
  1: {
    1: ['Al-Fatihah', 'An-Nas', 'Al-Falaq', 'Al-Ikhlas'],
    2: ['Al-Lahab', 'An-Nasr', 'Al-Kafirun', 'Al-Kautsar'],
  },
  2: {
    1: ['An-Nas', 'Al-Falaq', 'Al-Kautsar', 'Al-Ma’un'],
    2: ['Al-Quraisy', 'Al-Fil', 'Al-‘Asr', 'At-Takasur'],
  },
  3: {
    1: ['Al-‘Alaq (1-5)', 'Al-Humazah', 'Al-‘Asr', 'At-Takasur'],
    2: ['Al-Qari’ah', 'Al-‘Adiyat', 'Az-Zalzalah', 'Al-Qadr'],
  },
  4: {
    1: ['Al-Hujurat (13)', 'At-Tin', 'Al-Insyirah', 'Ad-Duha'],
    2: ['At-Tin', 'Al-Bayyinah', 'Al-Qadr', 'Al-‘Alaq'],
  },
  5: {
    1: ['Al-Ma’un', 'Ad-Duha', 'Al-Insyirah', 'At-Tin'],
    2: ['Al-Lail', 'Asy-Syams', 'Al-Balad', 'Al-Fajr (1-15)'],
  },
  6: {
    1: ['Ad-Duha', 'Al-A’la', 'Al-Ghasyiyah', 'Al-Fajr'],
    2: ['Al-A’la', 'At-Tariq', 'Al-Buruj', 'Al-Insyiqaq'],
  },
};

export const SHALAT_ASPECTS: Array<{ key: string; label: string; short: string }> = [
  { key: 'niat', label: 'Niat & Takbiratul Ihram', short: 'Niat & Takbir' },
  { key: 'bacaan', label: 'Bacaan Surah & Doa', short: 'Bacaan' },
  { key: 'gerakan', label: 'Rukuk, I’tidal & Sujud', short: 'Gerakan' },
  { key: 'tasyahud', label: 'Iftirasy, Tasyahud & Salam', short: 'Tasyahud & Salam' },
  { key: 'tumakninah', label: 'Ketertiban & Tumakninah', short: 'Tumakninah' },
];

export const KEAKTIFAN_QUICK_NOTES: string[] = [
  'Menulis materi dan tugas dengan lengkap serta rapi sesuai arahan guru.',
  'Tulisan masih kurang lengkap, perlu pendampingan untuk menyelesaikan catatan.',
  'Tidak menulis pada pertemuan ini, perlu motivasi dan bimbingan khusus.',
];

export const CHAPTER_TITLES: Record<KelasLevel, Record<number, string>> = {
  1: {
    1: "Aku Cinta Al-Qur'an",
    2: 'Mengenal Rukun Iman',
    3: 'Aku Suka Membaca Basmalah dan Hamdalah',
    4: 'Mengenal Rukun Islam',
    5: 'Nabi dan Rasul Panutanku',
    6: "Al-Qur'an Pedoman Hidupku",
    7: 'Kasih Sayang terhadap Sesama',
    8: 'Aku Suka Berterima Kasih dan Disiplin',
    9: 'Membiasakan Hidup Bersih',
    10: 'Nabi Adam a.s. Manusia Pertama',
  },
  2: {
    1: 'Ayo Belajar Al-Qur’an',
    2: 'Mari Mengenal Allah Swt.',
    3: 'Ayo Berperilaku Terpuji',
    4: 'Alhamdulillah Aku Bisa Salat',
    5: 'Keteladanan Nabi Nuh a.s.',
    6: 'Senang Bisa Membaca Al-Qur’an',
    7: 'Mari Mengenal Malaikat-Malaikat Allah',
    8: 'Aku Senang Berakhlak Terpuji',
    9: 'Ayo Zikir dan Doa Setelah Salat',
    10: 'Asyiknya Belajar Kisah Nabi Ibrahim a.s.',
  },
  3: {
    1: 'Asyiknya Belajar Surah Al-‘Alaq',
    2: 'Ayo Mengenal Tuhan Kita',
    3: 'Perilaku Terpuji Adalah Kepribadianku',
    4: 'Aku Bangga Mampu Berpuasa',
    5: 'Aku Suka Belajar Sejarah Islam',
    6: 'Senangnya Belajar Hadis',
    7: 'Ayo Beriman Kepada Kitab-Kitab Allah Swt.',
    8: 'Aku Senang Berkalimah Tayyibah',
    9: 'Senangnya Salat Rawatib',
    10: 'Nabi Muhammad saw. Rasulku',
  },
  4: {
    1: 'Mari Mengaji dan Mengkaji Q.S. Al-Hujurat/49:13 dan Hadis tentang Keragaman',
    2: 'Teladan Mulia Asmaulhusna',
    3: 'Indahnya Saling Menghargai dalam Keragaman',
    4: 'Menyambut Usia Balig',
    5: 'Kisah Hijrah Nabi Muhammad saw. ke Madinah',
    6: 'Mari Mengaji dan Mengkaji Q.S. At-Tin dan Hadis tentang Silaturahmi',
    7: 'Beriman Kepada Rasul-Rasul Allah',
    8: 'Aku Anak Saleh',
    9: 'Mengenal Salat Jumat, Duha, dan Tahajud',
    10: 'Kisah Nabi Muhammad saw. Membangun Kota Madinah',
  },
  5: {
    1: 'Menyayangi Anak Yatim (Q.S. Al-Ma’un)',
    2: 'Lebih Dekat dengan Nama-Nama Allah (Asmaulhusna)',
    3: 'Aku Anak Saleh (Saling Menghargai & Manusia Khalifah)',
    4: 'Hidup Lapang dengan Berbagi (Zakat, Infak, Sedekah, Hadiah)',
    5: 'Meneladani Perjuangan Rasulullah (Fathu Makkah & Haji Wada)',
    6: 'Hidup Damai dalam Kebersamaan (Q.S. Ali ‘Imran/3:64 & Al-Baqarah/2:256)',
    7: 'Ketika Kehidupan Telah Berhenti (Iman Kepada Hari Akhir)',
    8: 'Senangnya Berteman (Persaudaraan dalam Islam)',
    9: 'Ibadah Haji dan Kurban',
    10: 'Keteladanan Khulafaurasyidin',
  },
  6: {
    1: 'Belajar Al-Qur’an dan Hadis (Q.S. Ad-Duha)',
    2: 'Allah Swt. Maha Segalanya (Asmaulhusna)',
    3: 'Hidup Damai dengan Saling Memaafkan',
    4: 'Hukum Halal dan Haram',
    5: 'Jasa Khulafaurasyidin untuk Dunia (Abu Bakar & Umar bin Khattab)',
    6: 'Mengaji Al-Qur’an Surah Al-A’la',
    7: 'Indahnya Ketetapan Allah (Iman Kepada Qada dan Qadar)',
    8: 'Peduli Lingkungan',
    9: 'Mengamalkan Puasa Sunah',
    10: 'Meneladani Jasa Khalifah Utsman bin Affan dan Ali bin Abi Thalib',
  },
};

interface SeedTPRaw {
  kelas: KelasLevel;
  bab: number;
  tps: Array<{ kode: string; deskripsi: string }>;
}

const SEED_TP_DATA: SeedTPRaw[] = [
  // ==================== KELAS 1 ====================
  {
    kelas: 1,
    bab: 1,
    tps: [
      { kode: '1.1.1', deskripsi: 'Mengenal huruf hijaiah dan harakatnya (fathah, kasrah, dammah) dengan baik dan benar.' },
      { kode: '1.1.2', deskripsi: 'Melafalkan Surah Al-Fatihah dengan tartil serta membiasakan membaca Al-Qur’an setiap hari.' },
      { kode: '1.1.3', deskripsi: 'Menunjukkan sikap berani dan percaya diri saat melafalkan huruf hijaiah serta Surah Al-Fatihah.' },
    ],
  },
  {
    kelas: 1,
    bab: 2,
    tps: [
      { kode: '1.2.1', deskripsi: 'Menyebutkan enam rukun iman secara berurutan dengan benar.' },
      { kode: '1.2.2', deskripsi: 'Meyakini adanya Allah Swt. sebagai Pencipta alam semesta dan ciptaan-Nya.' },
      { kode: '1.2.3', deskripsi: 'Menunjukkan sikap peduli dan bersyukur atas ciptaan Allah Swt. di lingkungan sekitar.' },
    ],
  },
  {
    kelas: 1,
    bab: 3,
    tps: [
      { kode: '1.3.1', deskripsi: 'Melafalkan kalimat basmalah dan hamdalah beserta artinya dengan tepat.' },
      { kode: '1.3.2', deskripsi: 'Membiasakan membaca basmalah sebelum memulai kegiatan dan hamdalah setelah selesai kegiatan.' },
      { kode: '1.3.3', deskripsi: 'Menunjukkan perilaku santun dan bersyukur kepada Allah Swt. dalam kehidupan sehari-hari.' },
    ],
  },
  {
    kelas: 1,
    bab: 4,
    tps: [
      { kode: '1.4.1', deskripsi: 'Menyebutkan lima rukun Islam secara berurutan dengan benar.' },
      { kode: '1.4.2', deskripsi: 'Melafalkan dua kalimat syahadat beserta artinya dengan lancar.' },
      { kode: '1.4.3', deskripsi: 'Membiasakan diri melaksanakan ibadah sesuai rukun Islam dengan penuh semangat.' },
    ],
  },
  {
    kelas: 1,
    bab: 5,
    tps: [
      { kode: '1.5.1', deskripsi: 'Mengenal pengertian nabi dan rasul serta nama-nama nabi dan rasul yang wajib diimani.' },
      { kode: '1.5.2', deskripsi: 'Menceritakan keteladanan Nabi Muhammad saw. dalam bersikap jujur dan kasih sayang.' },
      { kode: '1.5.3', deskripsi: 'Membiasakan berselawat kepada Nabi Muhammad saw. dengan penuh kecintaan.' },
    ],
  },
  {
    kelas: 1,
    bab: 6,
    tps: [
      { kode: '1.6.1', deskripsi: 'Mengenal harakat tanwin (fathatain, kasratain, dammatain) pada huruf hijaiah.' },
      { kode: '1.6.2', deskripsi: 'Melafalkan Surah Al-Ikhlas dengan tartil dan memahami pesan pokok tentang keesaan Allah Swt.' },
      { kode: '1.6.3', deskripsi: 'Menunjukkan sikap rajin berdoa dan hanya memohon pertolongan kepada Allah Swt.' },
    ],
  },
  {
    kelas: 1,
    bab: 7,
    tps: [
      { kode: '1.7.1', deskripsi: 'Mengenal sifat Allah Swt. Ar-Rahman (Maha Pengasih) dan Ar-Rahim (Maha Penyayang).' },
      { kode: '1.7.2', deskripsi: 'Menunjukkan perilaku kasih sayang kepada orang tua, guru, teman, dan makhluk hidup lainnya.' },
      { kode: '1.7.3', deskripsi: 'Membiasakan sikap tolong-menolong dan ramah terhadap sesama di sekolah maupun di rumah.' },
    ],
  },
  {
    kelas: 1,
    bab: 8,
    tps: [
      { kode: '1.8.1', deskripsi: 'Menjelaskan pentingnya bersikap terima kasih kepada sesama dan berperilaku disiplin.' },
      { kode: '1.8.2', deskripsi: 'Membiasakan mengucapkan terima kasih saat menerima bantuan atau pemberian.' },
      { kode: '1.8.3', deskripsi: 'Menerapkan perilaku disiplin waktu dalam belajar, beribadah, dan bermain.' },
    ],
  },
  {
    kelas: 1,
    bab: 9,
    tps: [
      { kode: '1.9.1', deskripsi: 'Menjelaskan tata cara menjaga kebersihan diri, pakaian, dan lingkungan sekitar.' },
      { kode: '1.9.2', deskripsi: 'Mempraktikkan tata cara berwudu dengan urutan yang benar sebelum melaksanakan salat.' },
      { kode: '1.9.3', deskripsi: 'Membiasakan hidup bersih dan rapi sebagai wujud keimanan kepada Allah Swt.' },
    ],
  },
  {
    kelas: 1,
    bab: 10,
    tps: [
      { kode: '1.10.1', deskripsi: 'Menceritakan kisah penciptaan Nabi Adam a.s. sebagai manusia pertama di bumi.' },
      { kode: '1.10.2', deskripsi: 'Menjelaskan keteladanan Nabi Adam a.s. dalam mengakui kesalahan dan memohon ampunan Allah Swt.' },
      { kode: '1.10.3', deskripsi: 'Membiasakan sikap berani meminta maaf ketika berbuat salah.' },
    ],
  },

  // ==================== KELAS 2 ====================
  {
    kelas: 2,
    bab: 1,
    tps: [
      { kode: '2.1.1', deskripsi: 'Membaca Surah An-Nas dengan tartil serta memahami pesan pokok perlindungannya kepada Allah Swt.' },
      { kode: '2.1.2', deskripsi: 'Mengenal huruf hijaiah bersambung sesuai makharijul huruf dengan tepat.' },
      { kode: '2.1.3', deskripsi: 'Membiasakan membaca Surah An-Nas dalam kegiatan berdoa sehari-hari.' },
    ],
  },
  {
    kelas: 2,
    bab: 2,
    tps: [
      { kode: '2.2.1', deskripsi: 'Menyebutkan arti Asmaulhusna Al-Hafiz, Al-Wali, Al-‘Alim, dan Al-Khabir dengan benar.' },
      { kode: '2.2.2', deskripsi: 'Menunjukkan perilaku tawakal, peduli, tekun belajar, dan teliti sebagai cerminan Asmaulhusna.' },
      { kode: '2.2.3', deskripsi: 'Meyakini bahwa Allah Swt. Maha Memelihara, Maha Melindungi, Maha Mengetahui, dan Maha Teliti.' },
    ],
  },
  {
    kelas: 2,
    bab: 3,
    tps: [
      { kode: '2.3.1', deskripsi: 'Menjelaskan arti dan manfaat sikap menyayangi sesama, empati, bertutur kata lembut, dan jujur.' },
      { kode: '2.3.2', deskripsi: 'Membiasakan bersikap jujur, empati, dan berbicara sopan kepada orang tua, guru, dan teman.' },
      { kode: '2.3.3', deskripsi: 'Memberikan contoh nyata perilaku terpuji di lingkungan rumah dan sekolah.' },
    ],
  },
  {
    kelas: 2,
    bab: 4,
    tps: [
      { kode: '2.4.1', deskripsi: 'Menjelaskan ketentuan azan, ikamah, dan tata cara salat fardu dengan benar.' },
      { kode: '2.4.2', deskripsi: 'Mempraktikkan gerakan dan bacaan salat fardu secara tertib dan tumakninah.' },
      { kode: '2.4.3', deskripsi: 'Membiasakan melaksanakan salat lima waktu dengan penuh kesadaran dan disiplin.' },
    ],
  },
  {
    kelas: 2,
    bab: 5,
    tps: [
      { kode: '2.5.1', deskripsi: 'Menceritakan kisah dakwah Nabi Nuh a.s. beserta kesabarannya menghadapi kaumnya.' },
      { kode: '2.5.2', deskripsi: 'Meneladani sikap sabar, kerja keras, dan taat kepada Allah Swt. dari kisah Nabi Nuh a.s.' },
      { kode: '2.5.3', deskripsi: 'Menunjukkan sikap pantang menyerah dalam belajar dan berbuat kebaikan.' },
    ],
  },
  {
    kelas: 2,
    bab: 6,
    tps: [
      { kode: '2.6.1', deskripsi: 'Membaca dan menghafal Surah Al-Falaq dan Surah Al-Kautsar dengan tartil.' },
      { kode: '2.6.2', deskripsi: 'Menjelaskan pesan pokok Surah Al-Falaq dan Surah Al-Kautsar tentang bersyukur dan berlindung kepada Allah.' },
      { kode: '2.6.3', deskripsi: 'Menulis huruf hijaiah bersambung secara rapi dan benar.' },
    ],
  },
  {
    kelas: 2,
    bab: 7,
    tps: [
      { kode: '2.7.1', deskripsi: 'Menyebutkan nama-nama sepuluh malaikat Allah Swt. beserta tugasnya masing-masing.' },
      { kode: '2.7.2', deskripsi: 'Menunjukkan perilaku taat dan hati-hati dalam bertindak sebagai wujud iman kepada malaikat.' },
      { kode: '2.7.3', deskripsi: 'Meyakini keberadaan malaikat Allah Swt. yang senantiasa mencatat amal perbuatan manusia.' },
    ],
  },
  {
    kelas: 2,
    bab: 8,
    tps: [
      { kode: '2.8.1', deskripsi: 'Menjelaskan pentingnya gaya hidup bersih, hidup rapi, dan teratur dalam Islam.' },
      { kode: '2.8.2', deskripsi: 'Membiasakan bersikap berani bertanya dan menuntut ilmu dengan penuh semangat.' },
      { kode: '2.8.3', deskripsi: 'Mempraktikkan perilaku menjaga kerapian diri, buku pelajaran, dan kelas.' },
    ],
  },
  {
    kelas: 2,
    bab: 9,
    tps: [
      { kode: '2.9.1', deskripsi: 'Melafalkan bacaan zikir (tasbih, tahmid, takbir, istigfar) dan doa setelah salat fardu.' },
      { kode: '2.9.2', deskripsi: 'Mempraktikkan zikir dan doa setelah salat dengan khusyuk dan tertib.' },
      { kode: '2.9.3', deskripsi: 'Membiasakan berzikir dan berdoa dalam berbagai aktivitas sehari-hari.' },
    ],
  },
  {
    kelas: 2,
    bab: 10,
    tps: [
      { kode: '2.10.1', deskripsi: 'Menceritakan kisah masa kecil hingga perjuangan dakwah Nabi Ibrahim a.s.' },
      { kode: '2.10.2', deskripsi: 'Meneladani keteguhan iman, keberanian, dan ketaatan Nabi Ibrahim a.s. kepada Allah Swt.' },
      { kode: '2.10.3', deskripsi: 'Menunjukkan sikap kritis, santun, dan patuh kepada perintah Allah Swt.' },
    ],
  },

  // ==================== KELAS 3 ====================
  {
    kelas: 3,
    bab: 1,
    tps: [
      { kode: '3.1.1', deskripsi: 'Membaca dan menghafal Q.S. Al-‘Alaq ayat 1–5 sesuai kaidah tajwid (qalqalah).' },
      { kode: '3.1.2', deskripsi: 'Menjelaskan pesan pokok Q.S. Al-‘Alaq ayat 1–5 tentang perintah membaca dan menuntut ilmu.' },
      { kode: '3.1.3', deskripsi: 'Menulis ayat Q.S. Al-‘Alaq ayat 1–5 dengan tulisan Arab yang benar dan rapi.' },
    ],
  },
  {
    kelas: 3,
    bab: 2,
    tps: [
      { kode: '3.2.1', deskripsi: 'Menjelaskan makna sifat wajib, mustahil, dan jaiz bagi Allah Swt. secara sederhana.' },
      { kode: '3.2.2', deskripsi: 'Mengenal Asmaulhusna Al-Wahhab dan Al-Kabir serta penerapannya dalam kehidupan sehari-hari.' },
      { kode: '3.2.3', deskripsi: 'Membiasakan sikap dermawan dan rendah hati sebagai bentuk pengamalan Asmaulhusna.' },
    ],
  },
  {
    kelas: 3,
    bab: 3,
    tps: [
      { kode: '3.3.1', deskripsi: 'Menjelaskan makna berbakti kepada orang tua, menghormati guru, dan menghargai orang lain.' },
      { kode: '3.3.2', deskripsi: 'Mempraktikkan perilaku hormat, patuh, dan santun kepada orang tua dan guru.' },
      { kode: '3.3.3', deskripsi: 'Membiasakan sikap menghargai pendapat dan perbedaan di lingkungan sekitar.' },
    ],
  },
  {
    kelas: 3,
    bab: 4,
    tps: [
      { kode: '3.4.1', deskripsi: 'Menjelaskan pengertian, syarat wajib, syarat sah, rukun, dan hal-hal yang membatalkan puasa.' },
      { kode: '3.4.2', deskripsi: 'Menyebutkan hikmah dan keutamaan ibadah puasa Ramadan bagi kesehatan jasmani dan rohani.' },
      { kode: '3.4.3', deskripsi: 'Menunjukkan semangat berlatih menjalankan ibadah puasa dan menjaga akhlak saat berpuasa.' },
    ],
  },
  {
    kelas: 3,
    bab: 5,
    tps: [
      { kode: '3.5.1', deskripsi: 'Mengenal kondisi masyarakat Arab pra-Islam serta masa kanak-kanak hingga remaja Nabi Muhammad saw.' },
      { kode: '3.5.2', deskripsi: 'Meneladani sifat amanah, jujur (Al-Amin), dan pekerja keras Nabi Muhammad saw.' },
      { kode: '3.5.3', deskripsi: 'Menceritakan kembali kisah teladan Nabi Muhammad saw. secara runtut.' },
    ],
  },
  {
    kelas: 3,
    bab: 6,
    tps: [
      { kode: '3.6.1', deskripsi: 'Membaca dan menghafal hadis tentang salat berjamaah dengan fasih dan lancar.' },
      { kode: '3.6.2', deskripsi: 'Menjelaskan kandungan hadis tentang keutamaan melaksanakan salat berjamaah.' },
      { kode: '3.6.3', deskripsi: 'Membiasakan melaksanakan salat secara berjamaah baik di rumah, sekolah, maupun masjid.' },
    ],
  },
  {
    kelas: 3,
    bab: 7,
    tps: [
      { kode: '3.7.1', deskripsi: 'Menyebutkan empat kitab suci Allah Swt. beserta nabi penerimanya dengan tepat.' },
      { kode: '3.7.2', deskripsi: 'Meyakini Al-Qur’an sebagai kitab suci penyempurna dan pedoman hidup umat Islam.' },
      { kode: '3.7.3', deskripsi: 'Menunjukkan kecintaan terhadap Al-Qur’an dengan membacanya secara rutin.' },
    ],
  },
  {
    kelas: 3,
    bab: 8,
    tps: [
      { kode: '3.8.1', deskripsi: 'Melafalkan kalimah tayyibah Subhanallah, Masyaallah, Insyaallah, dan Allahu Akbar beserta artinya.' },
      { kode: '3.8.2', deskripsi: 'Menjelaskan waktu yang tepat untuk mengucapkan masing-masing kalimah tayyibah.' },
      { kode: '3.8.3', deskripsi: 'Membiasakan mengucapkan kalimah tayyibah dalam situasi sehari-hari dengan penuh kesadaran.' },
    ],
  },
  {
    kelas: 3,
    bab: 9,
    tps: [
      { kode: '3.9.1', deskripsi: 'Menjelaskan pengertian, macam-macam, dan jumlah rakaat salat sunah rawatib (qabliyah dan ba’diyah).' },
      { kode: '3.9.2', deskripsi: 'Mempraktikkan niat dan tata cara pelaksanaan salat sunah rawatib dengan benar.' },
      { kode: '3.9.3', deskripsi: 'Membiasakan melaksanakan salat sunah rawatib sebagai penyempurna salat fardu.' },
    ],
  },
  {
    kelas: 3,
    bab: 10,
    tps: [
      { kode: '3.10.1', deskripsi: 'Menceritakan kisah pengangkatan Nabi Muhammad saw. sebagai rasul dan wahyu pertama di Gua Hira.' },
      { kode: '3.10.2', deskripsi: 'Menjelaskan ketabahan Nabi Muhammad saw. dalam menghadapi tantangan dakwah awal di Makkah.' },
      { kode: '3.10.3', deskripsi: 'Meneladani keberanian dan keteguhan Nabi Muhammad saw. dalam menyampaikan kebenaran.' },
    ],
  },

  // ==================== KELAS 4 ====================
  {
    kelas: 4,
    bab: 1,
    tps: [
      { kode: '4.1.1', deskripsi: 'Membaca Q.S. Al-Hujurat/49:13 dengan tartil sesuai hukum bacaan mad dan ghunnah.' },
      { kode: '4.1.2', deskripsi: 'Menjelaskan pesan pokok Q.S. Al-Hujurat/49:13 dan hadis tentang keragaman sebagai sunatullah.' },
      { kode: '4.1.3', deskripsi: 'Menunjukkan sikap saling mengenal, menghormati, dan bertoleransi di tengah keragaman.' },
    ],
  },
  {
    kelas: 4,
    bab: 2,
    tps: [
      { kode: '4.2.1', deskripsi: 'Menjelaskan arti Asmaulhusna Al-Malik, Al-‘Aziz, Al-Quddus, As-Salam, dan Al-Mu’min.' },
      { kode: '4.2.2', deskripsi: 'Memberikan contoh perilaku meneladani Asmaulhusna dalam menjaga kedamaian, kebersihan hati, dan ketertiban.' },
      { kode: '4.2.3', deskripsi: 'Membiasakan berakhlak mulia dengan meneladani sifat-sifat Allah Swt. di sekolah dan masyarakat.' },
    ],
  },
  {
    kelas: 4,
    bab: 3,
    tps: [
      { kode: '4.3.1', deskripsi: 'Mengidentifikasi bentuk-bentuk keragaman suku, budaya, dan agama di Indonesia sebagai rahmat Allah.' },
      { kode: '4.3.2', deskripsi: 'Menjelaskan ajaran Islam tentang toleransi, kebaikan, dan larangan saling merendahkan.' },
      { kode: '4.3.3', deskripsi: 'Mempraktikkan sikap saling menghargai dan bekerja sama dengan teman yang berbeda latar belakang.' },
    ],
  },
  {
    kelas: 4,
    bab: 4,
    tps: [
      { kode: '4.4.1', deskripsi: 'Menyebutkan tanda-tanda usia balig menurut ilmu fikih dan ilmu biologi dengan santun.' },
      { kode: '4.4.2', deskripsi: 'Menjelaskan kewajiban-kewajiban syariat yang berlaku bagi seorang muslim yang telah balig.' },
      { kode: '4.4.3', deskripsi: 'Menunjukkan sikap bertanggung jawab, menjaga aurat, dan taat beribadah dalam menyambut usia balig.' },
    ],
  },
  {
    kelas: 4,
    bab: 5,
    tps: [
      { kode: '4.5.1', deskripsi: 'Menjelaskan sebab-sebab dan peristiwa penting dalam kisah hijrah Nabi Muhammad saw. ke Madinah.' },
      { kode: '4.5.2', deskripsi: 'Menceritakan peran sahabat dalam peristiwa hijrah Nabi Muhammad saw. ke Madinah.' },
      { kode: '4.5.3', deskripsi: 'Meneladani semangat pengorbanan, persaudaraan, dan optimisme dalam menghadapi perubahan.' },
    ],
  },
  {
    kelas: 4,
    bab: 6,
    tps: [
      { kode: '4.6.1', deskripsi: 'Membaca dan menghafal Q.S. At-Tin serta hadis tentang keutamaan silaturahmi dengan tartil.' },
      { kode: '4.6.2', deskripsi: 'Menjelaskan pesan pokok Q.S. At-Tin tentang penciptaan manusia dalam bentuk terbaik dan balasan amal.' },
      { kode: '4.6.3', deskripsi: 'Membiasakan menjalin silaturahmi dengan keluarga, tetangga, dan sahabat.' },
    ],
  },
  {
    kelas: 4,
    bab: 7,
    tps: [
      { kode: '4.7.1', deskripsi: 'Menjelaskan makna beriman kepada rasul-rasul Allah Swt. beserta sifat wajib dan mustahilnya.' },
      { kode: '4.7.2', deskripsi: 'Menyebutkan tujuan Allah Swt. mengutus rasul dan sifat-sifat mulia rasul (siddiq, amanah, tabligh, fatanah).' },
      { kode: '4.7.3', deskripsi: 'Menunjukkan perilaku jujur, dapat dipercaya, cerdas, dan komunikatif dalam kehidupan sehari-hari.' },
    ],
  },
  {
    kelas: 4,
    bab: 8,
    tps: [
      { kode: '4.8.1', deskripsi: 'Menjelaskan arti dan keutamaan salam, sikap senang menolong, serta ciri-ciri munafik yang harus dihindari.' },
      { kode: '4.8.2', deskripsi: 'Membiasakan mengucapkan salam saat bertemu dan menolong sesama dengan ikhlas.' },
      { kode: '4.8.3', deskripsi: 'Menjauhi perilaku dusta, ingkar janji, dan khianat dalam pergaulan sehari-hari.' },
    ],
  },
  {
    kelas: 4,
    bab: 9,
    tps: [
      { kode: '4.9.1', deskripsi: 'Menjelaskan ketentuan dan tata cara pelaksanaan salat Jumat, salat Duha, dan salat Tahajud.' },
      { kode: '4.9.2', deskripsi: 'Mempraktikkan niat dan tata cara salat Duha serta memahami keutamaan salat Tahajud.' },
      { kode: '4.9.3', deskripsi: 'Membiasakan mengerjakan salat wajib dan salat sunah secara istikamah.' },
    ],
  },
  {
    kelas: 4,
    bab: 10,
    tps: [
      { kode: '4.10.1', deskripsi: 'Menjelaskan langkah-langkah Nabi Muhammad saw. dalam membangun Kota Madinah (Masjid Nabawi, persaudaraan Muhajirin-Ansar, Piagam Madinah).' },
      { kode: '4.10.2', deskripsi: 'Mengidentifikasi nilai-nilai persatuan, toleransi, dan musyawarah dari kepemimpinan Nabi di Madinah.' },
      { kode: '4.10.3', deskripsi: 'Menerapkan semangat gotong royong dan kerukunan di lingkungan sekolah dan masyarakat.' },
    ],
  },

  // ==================== KELAS 5 ====================
  {
    kelas: 5,
    bab: 1,
    tps: [
      { kode: '5.1.1', deskripsi: 'Membaca dan menghafal Q.S. Al-Ma’un dengan tartil sesuai kaidah tajwid (mim mati).' },
      { kode: '5.1.2', deskripsi: 'Menjelaskan pesan pokok Q.S. Al-Ma’un tentang kepedulian kepada anak yatim dan fakir miskin serta larangan ria.' },
      { kode: '5.1.3', deskripsi: 'Membiasakan sikap peduli, menyayangi anak yatim, dan beribadah dengan tulus ikhlas.' },
    ],
  },
  {
    kelas: 5,
    bab: 2,
    tps: [
      { kode: '5.2.1', deskripsi: 'Menjelaskan arti Asmaulhusna Al-Qawiyyu, Al-Qayyum, Al-Muhyi, Al-Mumit, dan Al-Ba’is.' },
      { kode: '5.2.2', deskripsi: 'Menunjukkan sikap mandiri, tangguh, dan beramal saleh sebagai cerminan pemahaman Asmaulhusna.' },
      { kode: '5.2.3', deskripsi: 'Meyakini kekuasaan Allah Swt. atas kehidupan, kematian, dan hari kebangkitan.' },
    ],
  },
  {
    kelas: 5,
    bab: 3,
    tps: [
      { kode: '5.3.1', deskripsi: 'Menjelaskan indahnya saling menghargai pendapat, keyakinan, dan perbedaan sesama manusia.' },
      { kode: '5.3.2', deskripsi: 'Menjelaskan tugas manusia sebagai khalifah Allah di muka bumi untuk memelihara kedamaian dan kelestarian alam.' },
      { kode: '5.3.3', deskripsi: 'Mempraktikkan sikap demokratis, musyawarah, dan tanggung jawab terhadap lingkungan.' },
    ],
  },
  {
    kelas: 5,
    bab: 4,
    tps: [
      { kode: '5.4.1', deskripsi: 'Menjelaskan pengertian dan perbedaan antara zakat fitrah, infak, sedekah, dan hadiah.' },
      { kode: '5.4.2', deskripsi: 'Menyebutkan ketentuan penerima zakat (mustahik) serta hikmah berbagi kepada sesama.' },
      { kode: '5.4.3', deskripsi: 'Membiasakan gemar berinfak dan bersedekah dengan tulus untuk membantu sesama.' },
    ],
  },
  {
    kelas: 5,
    bab: 5,
    tps: [
      { kode: '5.5.1', deskripsi: 'Menceritakan peristiwa Fathu Makkah (penaklukan Kota Makkah) dan pesan-pesan penting Haji Wada.' },
      { kode: '5.5.2', deskripsi: 'Meneladani sikap pemaaf, bijaksana, dan kasih sayang Nabi Muhammad saw. saat Fathu Makkah.' },
      { kode: '5.5.3', deskripsi: 'Menghindari sikap dendam dan mengutamakan perdamaian dalam menyelesaikan perselisihan.' },
    ],
  },
  {
    kelas: 5,
    bab: 6,
    tps: [
      { kode: '5.6.1', deskripsi: 'Membaca Q.S. Ali ‘Imran/3:64 dan Q.S. Al-Baqarah/2:256 dengan tartil dan tajwid yang benar.' },
      { kode: '5.6.2', deskripsi: 'Menjelaskan isi kandungan ayat tentang hidup damai, toleransi beragama, dan mencari titik temu kebaikan.' },
      { kode: '5.6.3', deskripsi: 'Menunjukkan perilaku menghormati pemeluk agama lain tanpa mencampuradukkan akidah.' },
    ],
  },
  {
    kelas: 5,
    bab: 7,
    tps: [
      { kode: '5.7.1', deskripsi: 'Menjelaskan pengertian iman kepada hari akhir serta perbedaan kiamat sugra dan kiamat kubra.' },
      { kode: '5.7.2', deskripsi: 'Menyebutkan tahapan peristiwa setelah hari akhir dan hikmah beriman kepada hari akhir.' },
      { kode: '5.7.3', deskripsi: 'Menunjukkan sikap mawas diri, disiplin beribadah, dan semangat memperbanyak amal kebaikan.' },
    ],
  },
  {
    kelas: 5,
    bab: 8,
    tps: [
      { kode: '5.8.1', deskripsi: 'Menjelaskan makna ukhuwah islamiyah, ukhuwah wataniyah, dan ukhuwah insaniyah dalam berteman.' },
      { kode: '5.8.2', deskripsi: 'Mengidentifikasi adab berteman yang baik serta cara menghindari perundungan (bullying).' },
      { kode: '5.8.3', deskripsi: 'Mempraktikkan sikap setia kawan, jujur, dan saling mendukung dalam kebaikan.' },
    ],
  },
  {
    kelas: 5,
    bab: 9,
    tps: [
      { kode: '5.9.1', deskripsi: 'Menjelaskan pengertian, syarat, rukun, dan wajib ibadah haji serta ketentuan ibadah kurban.' },
      { kode: '5.9.2', deskripsi: 'Menyebutkan hikmah pelaksanaan ibadah haji dan berkurban bagi umat Islam.' },
      { kode: '5.9.3', deskripsi: 'Menunjukkan sikap rela berkorban dan kepedulian sosial terhadap lingkungan sekitar.' },
    ],
  },
  {
    kelas: 5,
    bab: 10,
    tps: [
      { kode: '5.10.1', deskripsi: 'Mengenal biografi singkat empat Khulafaurasyidin (Abu Bakar, Umar, Utsman, dan Ali).' },
      { kode: '5.10.2', deskripsi: 'Menjelaskan keteladanan kepemimpinan, kejujuran, keberanian, dan kedermawanan Khulafaurasyidin.' },
      { kode: '5.10.3', deskripsi: 'Menerapkan nilai-nilai amanah dan tanggung jawab sebagai pelajar.' },
    ],
  },

  // ==================== KELAS 6 ====================
  {
    kelas: 6,
    bab: 1,
    tps: [
      { kode: '6.1.1', deskripsi: 'Membaca dan menghafal Q.S. Ad-Duha dengan tartil serta memahami hukum bacaan tafkhim dan tarqiq.' },
      { kode: '6.1.2', deskripsi: 'Menjelaskan pesan pokok Q.S. Ad-Duha dan hadis tentang keutamaan memberi dibanding menerima.' },
      { kode: '6.1.3', deskripsi: 'Membiasakan sikap optimis, bersyukur atas nikmat Allah, serta menyantuni anak yatim dan peminta-minta.' },
    ],
  },
  {
    kelas: 6,
    bab: 2,
    tps: [
      { kode: '6.2.1', deskripsi: 'Menjelaskan arti Asmaulhusna Al-Ghaffar, Al-‘Afuww, Al-Wahid, dan As-Samad.' },
      { kode: '6.2.2', deskripsi: 'Memberikan contoh pengamalan Asmaulhusna melalui sikap pemaaf, bertauhid murni, dan tempat bergantung yang baik.' },
      { kode: '6.2.3', deskripsi: 'Membiasakan berzikir dan memohon ampunan kepada Allah Swt. dengan penuh keikhlasan.' },
    ],
  },
  {
    kelas: 6,
    bab: 3,
    tps: [
      { kode: '6.3.1', deskripsi: 'Menjelaskan pengertian, hikmah, dan adab menyatakan penyesalan serta memaafkan kesalahan orang lain.' },
      { kode: '6.3.2', deskripsi: 'Membedakan sikap pemaaf sejati dengan dendam berdasarkan ajaran Al-Qur’an dan hadis.' },
      { kode: '6.3.3', deskripsi: 'Mempraktikkan budaya saling meminta maaf dan memberi maaf demi terciptanya kehidupan yang damai.' },
    ],
  },
  {
    kelas: 6,
    bab: 4,
    tps: [
      { kode: '6.4.1', deskripsi: 'Menjelaskan definisi halal dan haram serta dasar penetapan hukum halal-haram dalam Islam.' },
      { kode: '6.4.2', deskripsi: 'Mengidentifikasi kriteria makanan, minuman, dan perbuatan yang halal maupun haram dalam kehidupan sehari-hari.' },
      { kode: '6.4.3', deskripsi: 'Membiasakan memilih dan mengonsumsi produk halal serta menjauhi hal-hal yang diharamkan.' },
    ],
  },
  {
    kelas: 6,
    bab: 5,
    tps: [
      { kode: '6.5.1', deskripsi: 'Menceritakan jasa Khalifah Abu Bakar As-Siddiq r.a. dan Umar bin Khattab r.a. bagi kemajuan peradaban Islam.' },
      { kode: '6.5.2', deskripsi: 'Meneladani ketegasan, keadilan, kesederhanaan, dan kecintaan terhadap kebenaran dari Abu Bakar dan Umar.' },
      { kode: '6.5.3', deskripsi: 'Menunjukkan sikap adil dan amanah dalam menjalankan tugas di sekolah.' },
    ],
  },
  {
    kelas: 6,
    bab: 6,
    tps: [
      { kode: '6.6.1', deskripsi: 'Membaca, menulis, dan menghafal Q.S. Al-A’la dengan tartil dan tajwid yang tepat.' },
      { kode: '6.6.2', deskripsi: 'Menjelaskan pesan pokok Q.S. Al-A’la tentang menyucikan nama Allah, berzikir, dan keutamaan akhirat.' },
      { kode: '6.6.3', deskripsi: 'Membiasakan bertasbih dan menjaga keseimbangan antara ikhtiar dunia dan bekal akhirat.' },
    ],
  },
  {
    kelas: 6,
    bab: 7,
    tps: [
      { kode: '6.7.1', deskripsi: 'Menjelaskan pengertian qada dan qadar serta perbedaan takdir mubram dan takdir mu’allaq.' },
      { kode: '6.7.2', deskripsi: 'Menyebutkan hikmah beriman kepada qada dan qadar dalam menghadapi keberhasilan maupun ujian hidup.' },
      { kode: '6.7.3', deskripsi: 'Menunjukkan sikap ikhtiar sungguh-sungguh, berdoa, dan bertawakal kepada Allah Swt.' },
    ],
  },
  {
    kelas: 6,
    bab: 8,
    tps: [
      { kode: '6.8.1', deskripsi: 'Menjelaskan ajaran Islam tentang kepedulian terhadap kelestarian alam dan larangan berbuat kerusakan di bumi.' },
      { kode: '6.8.2', deskripsi: 'Mengidentifikasi aksi nyata menjaga lingkungan di rumah, sekolah, dan masyarakat.' },
      { kode: '6.8.3', deskripsi: 'Mempraktikkan kebiasaan hemat energi, menjaga kebersihan, dan menanam/merawat tanaman.' },
    ],
  },
  {
    kelas: 6,
    bab: 9,
    tps: [
      { kode: '6.9.1', deskripsi: 'Menjelaskan pengertian, jenis-jenis (Senin-Kamis, Arafah, Asyura, Syawal, Ayyamul Bidh), dan ketentuan puasa sunah.' },
      { kode: '6.9.2', deskripsi: 'Menyebutkan hikmah dan keutamaan menjalankan puasa sunah bagi ketakwaan seorang muslim.' },
      { kode: '6.9.3', deskripsi: 'Menunjukkan semangat berlatih melaksanakan ibadah puasa sunah sesuai kemampuan.' },
    ],
  },
  {
    kelas: 6,
    bab: 10,
    tps: [
      { kode: '6.10.1', deskripsi: 'Menceritakan jasa Khalifah Utsman bin Affan r.a. dan Ali bin Abi Thalib r.a. bagi perkembangan Islam.' },
      { kode: '6.10.2', deskripsi: 'Meneladani sifat dermawan, santun, cerdas, dan pemberani dari Khalifah Utsman dan Ali.' },
      { kode: '6.10.3', deskripsi: 'Membiasakan semangat menuntut ilmu dan berbagi kebaikan kepada sesama.' },
    ],
  },
];

export function buildInitialTPList(): TujuanPembelajaran[] {
  const list: TujuanPembelajaran[] = [];
  for (const item of SEED_TP_DATA) {
    const semester: SemesterNumber = item.bab <= 5 ? 1 : 2;
    const lingkupMateri = CHAPTER_TITLES[item.kelas][item.bab];
    for (const tp of item.tps) {
      list.push({
        id: `tp-${item.kelas}-${item.bab}-${tp.kode}`,
        kelas: item.kelas,
        rombel: 'Semua',
        semester,
        bab: item.bab,
        lingkupMateri,
        kodeTp: tp.kode,
        deskripsi: tp.deskripsi,
      });
    }
  }
  return list;
}
