import { SoalDifficulty } from '../types/pai';

export interface CuratedSeedQuestion {
  tpOffset: number;
  difficulty: SoalDifficulty;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const s = (
  tpOffset: number,
  difficulty: SoalDifficulty,
  question: string,
  options: string[],
  correctIndex: number,
  explanation: string
): CuratedSeedQuestion => ({
  tpOffset,
  difficulty,
  question,
  options,
  correctIndex,
  explanation,
});

export const LOWER_BANK_SEEDS: Record<string, CuratedSeedQuestion[]> = {
  // ==================== KELAS 1 (3 Opsi, Target 2 soal/bab = 10/smt) ====================
  '1-1': [
    s(0, 'Mudah', 'Tanda baca garis miring di atas huruf hijaiah yang berbunyi "a" disebut ....', ['Fathah', 'Kasrah', 'Dammah'], 0, 'Fathah berada di atas huruf hijaiah dan dibaca vokal "a".'),
    s(1, 'Sedang', 'Surah Al-Fatihah terdiri atas berapa ayat?', ['5 ayat', '6 ayat', '7 ayat'], 2, 'Surah Al-Fatihah terdiri atas 7 ayat dan wajib dibaca saat salat.'),
    s(2, 'Mudah', 'Kitab suci umat Islam adalah ....', ['Al-Qur’an', 'Injil', 'Zabur'], 0, 'Al-Qur’an adalah kitab suci pedoman hidup umat Islam.'),
  ],
  '1-2': [
    s(0, 'Mudah', 'Jumlah Rukun Iman ada ....', ['Lima', 'Enam', 'Tujuh'], 1, 'Rukun Iman berjumlah 6 perkara.'),
    s(1, 'Sedang', 'Rukun Iman yang pertama adalah iman kepada ....', ['Malaikat Allah', 'Allah Swt.', 'Nabi dan Rasul'], 1, 'Rukun Iman pertama adalah beriman kepada Allah Swt.'),
    s(2, 'Sedang', 'Langit, bumi, tumbuhan, dan hewan adalah ciptaan ....', ['Manusia', 'Malaikat', 'Allah Swt.'], 2, 'Seluruh alam semesta beserta isinya diciptakan oleh Allah Swt.'),
  ],
  '1-3': [
    s(0, 'Mudah', 'Sebelum makan dan belajar, kita sebaiknya membaca ....', ['Hamdalah', 'Basmalah', 'Takbir'], 1, 'Setiap perbuatan baik diawali dengan membaca Basmalah (Bismillahirrahmanirrahim).'),
    s(1, 'Mudah', 'Setelah selesai melakukan kegiatan atau mendapat nikmat, kita mengucapkan ....', ['Alhamdulillah', 'Subhanallah', 'Astaghfirullah'], 0, 'Alhamdulillah (Hamdalah) dibaca sebagai wujud rasa syukur kepada Allah Swt.'),
    s(2, 'Sedang', 'Arti bacaan "Alhamdulillahi rabbil ‘alamin" adalah ....', ['Dengan nama Allah', 'Segala puji bagi Allah, Tuhan semesta alam', 'Allah Mahabesar'], 1, 'Hamdalah berarti segala puji bagi Allah, Tuhan seluruh alam.'),
  ],
  '1-4': [
    s(0, 'Mudah', 'Jumlah Rukun Islam ada ....', ['Empat', 'Lima', 'Enam'], 1, 'Rukun Islam ada 5: Syahadat, Salat, Zakat, Puasa, dan Haji.'),
    s(1, 'Sedang', 'Rukun Islam yang pertama adalah mengucapkan ....', ['Dua kalimat syahadat', 'Salat lima waktu', 'Membayar zakat'], 0, 'Rukun Islam pertama adalah membaca dua kalimat syahadat.'),
    s(2, 'Sedang', 'Ibadah wajib yang dikerjakan lima kali sehari semalam adalah ....', ['Puasa', 'Salat', 'Zakat'], 1, 'Salat fardu dikerjakan 5 waktu setiap hari (Subuh, Zuhur, Asar, Magrib, Isya).'),
  ],
  '1-5': [
    s(0, 'Mudah', 'Nabi dan rasul yang terakhir diutus oleh Allah Swt. adalah ....', ['Nabi Adam a.s.', 'Nabi Ibrahim a.s.', 'Nabi Muhammad saw.'], 2, 'Nabi Muhammad saw. adalah nabi penutup (Khatamul Anbiya).'),
    s(1, 'Sedang', 'Ketika mendengar nama Nabi Muhammad saw. disebut, kita dianjurkan membaca ....', ['Selawat', 'Doa tidur', 'Istigfar'], 0, 'Kita berselawat: "Allahumma shalli ‘ala sayyidina Muhammad".'),
    s(2, 'Sedang', 'Sejak kecil Nabi Muhammad saw. selalu berkata jujur sehingga diberi gelar ....', ['Al-Amin', 'Al-Faruq', 'As-Siddiq'], 0, 'Al-Amin artinya orang yang jujur dan dapat dipercaya.'),
  ],
  '1-6': [
    s(0, 'Mudah', 'Tanda baca harakat ganda (an, in, un) pada huruf hijaiah disebut ....', ['Sukun', 'Tanwin', 'Tasydid'], 1, 'Tanwin terdiri atas fathatain (an), kasratain (in), dan dammatain (un).'),
    s(1, 'Sedang', 'Surah Al-Ikhlas mengajarkan bahwa Allah Swt. itu ....', ['Esa (Satu)', 'Banyak', 'Memiliki anak'], 0, 'Qul huwallahu ahad berarti Katakanlah bahwa Allah Maha Esa.'),
    s(2, 'Mudah', 'Hanya kepada siapa kita memohon pertolongan dan berdoa?', ['Teman', 'Allah Swt.', 'Benda pusaka'], 1, 'Allah tempat bergantung dan memohon pertolongan (As-Samad).'),
  ],
  '1-7': [
    s(0, 'Mudah', 'Arti dari Asmaulhusna Ar-Rahman adalah Allah Maha ....', ['Pengasih', 'Penyayang', 'Mendengar'], 0, 'Ar-Rahman artinya Allah Maha Pengasih kepada semua makhluk.'),
    s(1, 'Sedang', 'Jika ada teman yang terjatuh saat bermain di sekolah, sikap kita sebaiknya ....', ['Menertawakannya', 'Menolongnya', 'Membiarkannya'], 1, 'Menolong teman adalah wujud kasih sayang terhadap sesama.'),
    s(2, 'Mudah', 'Kepada orang tua di rumah, anak saleh harus bersikap ....', ['Santun dan patuh', 'Membantah', 'Cuek'], 0, 'Menghormati dan menyayangi orang tua adalah perintah Allah Swt.'),
  ],
  '1-8': [
    s(0, 'Mudah', 'Ketika diberi hadiah atau dibantu teman, kita mengucapkan ....', ['Terima kasih', 'Permisi', 'Sampai jumpa'], 0, 'Mengucapkan terima kasih menunjukkan sikap bersyukur dan menghargai orang lain.'),
    s(1, 'Sedang', 'Contoh perilaku disiplin bagi siswa kelas 1 di sekolah adalah ....', ['Datang terlambat', 'Datang tepat waktu dan memakai seragam rapi', 'Membuang sampah di laci'], 1, 'Disiplin berarti menaati aturan dan tepat waktu.'),
    s(2, 'Sedang', 'Anak yang disiplin waktu selalu melaksanakan salat dan belajar dengan ....', ['Teratur', 'Malas-malasan', 'Terpaksa'], 0, 'Disiplin membantu hidup kita lebih teratur dan tertib.'),
  ],
  '1-9': [
    s(0, 'Mudah', 'Sebelum melaksanakan salat, umat Islam wajib bersuci dengan cara ....', ['Berwudu', 'Bermain air', 'Tidur'], 0, 'Wudu menghilangkan hadas kecil sebelum melaksanakan salat.'),
    s(1, 'Sedang', 'Anggota tubuh yang pertama kali dibasuh setelah niat dan membasuh telapak tangan saat wudu adalah ....', ['Kaki', 'Wajah / muka', 'Telinga'], 1, 'Urutan rukun wudu dimulai dari niat dan membasuh muka.'),
    s(2, 'Mudah', 'Kebersihan adalah sebagian dari ....', ['Permainan', 'Iman', 'Pekerjaan'], 1, 'Menjaga kebersihan diri dan lingkungan adalah cerminan keimanan.'),
  ],
  '1-10': [
    s(0, 'Mudah', 'Manusia pertama yang diciptakan oleh Allah Swt. adalah ....', ['Nabi Adam a.s.', 'Nabi Nuh a.s.', 'Nabi Musa a.s.'], 0, 'Nabi Adam a.s. adalah manusia pertama di muka bumi.'),
    s(1, 'Sedang', 'Ketika berbuat kesalahan, Nabi Adam a.s. segera ....', ['Menyalahkan orang lain', 'Mengakui salah dan memohon ampun', 'Bersembunyi'], 1, 'Nabi Adam a.s. bertaubat dan memohon ampun kepada Allah Swt.'),
    s(2, 'Sedang', 'Jika kita tidak sengaja berbuat salah kepada teman, sikap terpuji adalah ....', ['Berani meminta maaf', 'Marah', 'Pergi begitu saja'], 0, 'Meminta maaf dengan tulus merupakan teladan dari Nabi Adam a.s.'),
  ],

  // ==================== KELAS 2 (3 Opsi, Target 4 soal/bab = 20/smt) ====================
  '2-1': [
    s(0, 'Mudah', 'Surah An-Nas merupakan surah penutup (terakhir) dalam Al-Qur’an yang berjumlah ....', ['4 ayat', '5 ayat', '6 ayat'], 2, 'Surah An-Nas adalah surah ke-114 dan terdiri atas 6 ayat.'),
    s(1, 'Sedang', 'Pesan pokok Surah An-Nas mengajarkan kita agar selalu memohon perlindungan kepada ....', ['Allah Swt.', 'Malaikat', 'Sesama manusia'], 0, 'Surah An-Nas mengajarkan berlindung kepada Allah dari kejahatan bisikan setan.'),
    s(2, 'Sedang', 'Huruf hijaiah yang dapat disambung dengan huruf sesudahnya di awal kata contohnya adalah ....', ['Alif (ا)', 'Ba (ب)', 'Wawu (و)'], 1, 'Huruf Ba (ب) dapat disambung di awal, tengah, dan akhir kata.'),
    s(2, 'Mudah', 'Membaca Surah An-Nas sebelum tidur dan saat berdoa merupakan kebiasaan yang ....', ['Tercela', 'Terpuji', 'Dilarang'], 1, 'Membiasakan membaca Surah An-Nas menjaga kita dalam lindungan Allah Swt.'),
  ],
  '2-2': [
    s(0, 'Mudah', 'Asmaulhusna Al-Hafiz artinya Allah Maha ....', ['Memelihara', 'Mengetahui', 'Melindungi'], 0, 'Al-Hafiz berarti Allah Maha Memelihara seluruh makhluk-Nya.'),
    s(1, 'Sedang', 'Allah Swt. Maha Mengetahui segala sesuatu yang tampak maupun tersembunyi karena Dia bersifat ....', ['Al-Wali', 'Al-‘Alim', 'Al-Hafiz'], 1, 'Al-‘Alim artinya Allah Maha Mengetahui.'),
    s(0, 'Sedang', 'Arti dari Asmaulhusna Al-Wali adalah Allah Maha ....', ['Melindungi', 'Teliti', 'Pengasih'], 0, 'Al-Wali berarti Allah Maha Melindungi hamba-Nya yang beriman.'),
    s(2, 'Sukar', 'Siswa yang teliti saat mengerjakan tugas ulangan meneladani Asmaulhusna ....', ['Al-Khabir', 'Al-Hafiz', 'Al-Wali'], 0, 'Al-Khabir berarti Allah Maha Teliti dan Waspada.'),
  ],
  '2-3': [
    s(0, 'Mudah', 'Ikut merasakan kesedihan teman yang sedang tertimpa musibah disebut sikap ....', ['Empati', 'Iri hati', 'Sombong'], 0, 'Empati berarti mampu merasakan apa yang dialami orang lain.'),
    s(1, 'Sedang', 'Saat berbicara kepada orang tua dan guru, kita harus menggunakan kata-kata yang ....', ['Kasar dan keras', 'Lembut dan sopan', 'Cepat dan teriak'], 1, 'Bertutur kata lembut menunjukkan akhlak mulia anak saleh.'),
    s(2, 'Sedang', 'Siswa yang menemukan uang di kelas lalu mengembalikannya kepada pemiliknya menunjukkan sikap ....', ['Jujur', 'Curang', 'Pamer'], 0, 'Jujur berarti berkata dan berbuat sesuai kenyataan serta amanah.'),
    s(2, 'Mudah', 'Menyayangi teman yang berbeda asal daerah termasuk perilaku ....', ['Tercela', 'Terpuji', 'Sia-sia'], 1, 'Menyayangi sesama mempererat persaudaraan di sekolah.'),
  ],
  '2-4': [
    s(0, 'Mudah', 'Panggilan untuk mengajak umat Islam segera melaksanakan salat berjamaah disebut ....', ['Azan', 'Ikamah', 'Takbir'], 0, 'Azan dikumandangkan sebagai tanda masuknya waktu salat fardu.'),
    s(0, 'Sedang', 'Bacaan yang dikumandangkan sesaat sebelum salat berjamaah dimulai adalah ....', ['Azan', 'Ikamah', 'Zikir'], 1, 'Ikamah menandakan salat berjamaah akan segera didirikan.'),
    s(1, 'Sedang', 'Salat fardu yang dikerjakan sebanyak empat rakaat pada malam hari adalah salat ....', ['Magrib', 'Isya', 'Subuh'], 1, 'Salat Isya berjumlah 4 rakaat.'),
    s(2, 'Sedang', 'Gerakan berdiri tenang setelah rukuk dalam salat disebut ....', ['Sujud', 'I’tidal', 'Tasyahud'], 1, 'I’tidal adalah gerakan bangkit dari rukuk sambil membaca Sami’allahu liman hamidah.'),
  ],
  '2-5': [
    s(0, 'Mudah', 'Atas perintah Allah Swt., Nabi Nuh a.s. membuat .... yang sangat besar.', ['Istana', 'Kapal / perahu', 'Jembatan'], 1, 'Nabi Nuh a.s. membuat kapal besar untuk menyelamatkan umatnya yang beriman dari banjir besar.'),
    s(1, 'Sedang', 'Nabi Nuh a.s. berdakwah selama ratusan tahun menghadapi kaumnya dengan penuh ....', ['Kesabaran', 'Kemarahan', 'Keputusasaan'], 0, 'Keteladanan utama Nabi Nuh a.s. adalah kesabaran dan keteguhan dalam berdakwah.'),
    s(1, 'Sedang', 'Orang-orang yang menolak ajakan Nabi Nuh a.s. akhirnya ditimpa azab berupa ....', ['Gempa bumi', 'Banjir besar', 'Angin topan'], 1, 'Allah menenggelamkan kaum Nabi Nuh yang ingkar dengan banjir bandang.'),
    s(2, 'Sedang', 'Meneladani Nabi Nuh a.s., ketika menghadapi pelajaran yang sulit kita harus bersikap ....', ['Pantang menyerah', 'Berhenti belajar', 'Menyontek'], 0, 'Kerja keras dan pantang menyerah adalah cerminan meneladani Nabi Nuh a.s.'),
  ],
  '2-6': [
    s(0, 'Mudah', 'Surah Al-Falaq mengajarkan agar kita berlindung kepada Allah Tuhan yang menguasai ....', ['Waktu subuh', 'Lautan', 'Angin'], 0, 'Al-Falaq artinya waktu subuh.'),
    s(1, 'Sedang', 'Surah Al-Kautsar berisi perintah Allah agar kita rajin melaksanakan salat dan ....', ['Berkurban', 'Bermain', 'Berjalan'], 0, 'Ayat ke-2 Surah Al-Kautsar: "Fa shalli lirabbika wanhar" (dirikanlah salat dan berkurbanlah).'),
    s(1, 'Mudah', 'Arti kata Al-Kautsar adalah ....', ['Nikmat yang banyak', 'Waktu fajar', 'Pertolongan'], 0, 'Al-Kautsar berarti nikmat yang banyak dari Allah Swt.'),
    s(2, 'Sedang', 'Menulis huruf hijaiah bersambung dimulai dari arah ....', ['Kiri ke kanan', 'Kanan ke kiri', 'Atas ke bawah'], 1, 'Tulisan Arab/huruf hijaiah selalu ditulis dari kanan ke kiri.'),
  ],
  '2-7': [
    s(0, 'Mudah', 'Jumlah malaikat Allah Swt. yang wajib kita ketahui dan imani ada ....', ['5', '10', '25'], 1, 'Ada 10 malaikat Allah Swt. beserta tugasnya yang wajib diketahui.'),
    s(0, 'Sedang', 'Malaikat yang bertugas menyampaikan wahyu Allah kepada para nabi adalah Malaikat ....', ['Jibril', 'Mikail', 'Izrail'], 0, 'Malaikat Jibril bertugas menyampaikan wahyu.'),
    s(0, 'Sedang', 'Malaikat yang bertugas mencatat amal kebaikan manusia adalah ....', ['Raqib', 'Atid', 'Malik'], 0, 'Malaikat Raqib mencatat amal baik, sedangkan Atid mencatat amal buruk.'),
    s(1, 'Sukar', 'Meyakini bahwa Malaikat Raqib dan Atid selalu mengawasi kita membuat kita bersikap ....', ['Hati-hati dan jujur', 'Semaunya sendiri', 'Berbohong saat tidak ada guru'], 0, 'Iman kepada malaikat menumbuhkan kehati-hatian dalam berbuat.'),
  ],
  '2-8': [
    s(0, 'Mudah', 'Supaya kelas nyaman untuk belajar, menjaga kebersihan kelas menjadi tanggung jawab ....', ['Penjaga sekolah saja', 'Ketua kelas saja', 'Semua warga kelas'], 2, 'Seluruh siswa bekerja sama menjaga kebersihan kelas.'),
    s(1, 'Sedang', 'Jika belum memahami penjelasan guru di kelas, sikap anak yang gemar belajar adalah ....', ['Bertanya dengan sopan', 'Diam saja', 'Mengobrol dengan teman'], 0, 'Berani bertanya dengan santun adalah kunci menuntut ilmu.'),
    s(2, 'Mudah', 'Merapikan buku pelajaran dan alat tulis setelah selesai belajar mencerminkan hidup ....', ['Teratur dan rapi', 'Boros', 'Malas'], 0, 'Hidup rapi dan teratur memudahkan kita saat akan belajar lagi.'),
    s(1, 'Sedang', 'Dalam Islam, menuntut ilmu hukumnya .... bagi setiap muslim.', ['Wajib', 'Dilarang', 'Tidak penting'], 0, 'Menuntut ilmu adalah kewajiban setiap muslim laki-laki dan perempuan.'),
  ],
  '2-9': [
    s(0, 'Mudah', 'Bacaan zikir "Subhanallah" disebut juga bacaan ....', ['Tasbih', 'Tahmid', 'Takbir'], 0, 'Tasbih (Subhanallah), Tahmid (Alhamdulillah), Takbir (Allahu Akbar).'),
    s(0, 'Sedang', 'Bacaan "Astaghfirullahal ‘azim" diucapkan untuk ....', ['Memohon ampun kepada Allah', 'Memuji teman', 'Memulai makan'], 0, 'Istigfar adalah permohonan ampun kepada Allah Swt.'),
    s(1, 'Sedang', 'Saat berzikir dan berdoa setelah salat, sikap kita hendaknya ....', ['Khusyuk dan tenang', 'Sambil bercanda', 'Berlari-lari'], 0, 'Berdoa harus dilakukan dengan tenang, khusyuk, dan penuh harap kepada Allah.'),
    s(2, 'Mudah', 'Setelah selesai salat fardu, sebaiknya kita tidak langsung berdiri pergi, melainkan ....', ['Berzikir dan berdoa', 'Tidur di sajadah', 'Berteriak'], 0, 'Berzikir dan berdoa menyempurnakan ibadah salat kita.'),
  ],
  '2-10': [
    s(0, 'Mudah', 'Sejak kecil, Nabi Ibrahim a.s. berani berpikir kritis mencari siapa .... yang sebenarnya.', ['Tuhan Yang Maha Pencipta', 'Raja yang kaya', 'Pembuat patung'], 0, 'Nabi Ibrahim a.s. merenungi bulan, matahari, dan bintang hingga yakin Allah sebagai Pencipta.'),
    s(1, 'Sedang', 'Raja zalim yang menghukum Nabi Ibrahim a.s. dengan membakarnya di api yang besar adalah ....', ['Raja Firaun', 'Raja Namrud', 'Raja Abrahah'], 1, 'Raja Namrud membakar Nabi Ibrahim, namun Allah menjadikan api itu dingin dan menyelamatkannya.'),
    s(1, 'Sedang', 'Nabi Ibrahim a.s. bersama putranya, Nabi Ismail a.s., membangun kembali bangunan suci ....', ['Masjidil Aqsa', 'Ka’bah di Makkah', 'Masjid Nabawi'], 1, 'Nabi Ibrahim dan Nabi Ismail meninggikan fondasi Ka’bah.'),
    s(2, 'Sedang', 'Sikap mulia Nabi Ibrahim a.s. yang patut kita teladani adalah ....', ['Teguh iman dan patuh kepada Allah', 'Takut membela kebenaran', 'Menyerah pada kezaliman'], 0, 'Nabi Ibrahim dikenal dengan keteguhan iman dan ketaatannya kepada Allah Swt.'),
  ],

  // ==================== KELAS 3 (4 Opsi, Target 6 soal/bab = 30/smt) ====================
  '3-1': [
    s(0, 'Mudah', 'Surah Al-‘Alaq ayat 1–5 merupakan wahyu ... yang diterima Nabi Muhammad saw.', ['Pertama', 'Kedua', 'Ketiga', 'Terakhir'], 0, 'Al-‘Alaq 1–5 adalah wahyu pertama yang diturunkan di Gua Hira.'),
    s(0, 'Sedang', 'Hukum bacaan memantulkan bunyi huruf Ba, Jim, Dal, Ta, Qaf apabila bersukun disebut ....', ['Qalqalah', 'Idgham', 'Ikhfa', 'Izhar'], 0, 'Huruf Qalqalah disingkat baju di toko (ب ج د ط ق).'),
    s(1, 'Sedang', 'Kata pertama dalam Surah Al-‘Alaq adalah "Iqra’" yang artinya ....', ['Tulislah', 'Bacalah', 'Dengarlah', 'Hafalkanlah'], 1, 'Iqra’ berarti "Bacalah", menegaskan pentingnya membaca dan ilmu pengetahuan.'),
    s(1, 'Sukar', 'Menurut Q.S. Al-‘Alaq ayat 4, Allah Swt. mengajarkan manusia dengan perantaraan ....', ['Qalam (pena/alat tulis)', 'Pedang', 'Harta benda', 'Batu'], 0, 'Allażī ‘allama bil-qalam berarti Yang mengajar manusia dengan pena.'),
    s(2, 'Sedang', 'Dalam Q.S. Al-‘Alaq ayat 2 dijelaskan bahwa manusia diciptakan Allah Swt. dari ....', ['Tanah liat', 'Segumpal darah (‘alaq)', 'Cahaya', 'Air hujan'], 1, 'Khalaqal-insāna min ‘alaq (menciptakan manusia dari segumpal darah).'),
    s(2, 'Mudah', 'Pengamalan pesan pokok Q.S. Al-‘Alaq ayat 1–5 bagi seorang pelajar adalah ....', ['Rajin membaca buku dan tekun menuntut ilmu', 'Bermain gim sepanjang hari', 'Menyimpan buku tanpa dibaca', 'Malas mencatat pelajaran'], 0, 'Al-‘Alaq memotivasi umat Islam gemar membaca dan belajar.'),
  ],
  '3-2': [
    s(0, 'Mudah', 'Sifat yang pasti ada dan dimiliki oleh Allah Swt. disebut sifat ....', ['Wajib bagi Allah', 'Mustahil bagi Allah', 'Jaiz bagi Allah', 'Sunah'], 0, 'Sifat wajib adalah sifat kesempurnaan yang pasti dimiliki Allah Swt.'),
    s(0, 'Sedang', 'Kebalikan dari sifat wajib Allah yang tidak mungkin ada pada Allah disebut sifat ....', ['Mustahil', 'Jaiz', 'Makruh', 'Mubah'], 0, 'Sifat mustahil adalah sifat kekurangan yang tidak mungkin dimiliki Allah.'),
    s(1, 'Sedang', 'Asmaulhusna Al-Wahhab artinya Allah Maha ....', ['Pemberi Karunia', 'Memelihara', 'Mengetahui', 'Mendengar'], 0, 'Al-Wahhab berarti Allah Maha Pemberi karunia tanpa batas.'),
    s(1, 'Sedang', 'Asmaulhusna Al-Kabir artinya Allah Maha ....', ['Besar', 'Kecil', 'Pengasih', 'Teliti'], 0, 'Al-Kabir menunjukkan kebesaran dan keagungan Allah Swt.'),
    s(2, 'Sukar', 'Anak yang senang berbagi makanan atau membantu teman dengan tulus berarti meneladani sifat Allah ....', ['Al-Wahhab', 'Al-Mumit', 'Al-‘Adl', 'Al-Quddus'], 0, 'Meneladani Al-Wahhab diwujudkan dengan sikap dermawan dan suka memberi.'),
    s(2, 'Sedang', 'Meneladani Asmaulhusna Al-Kabir membuat kita tidak boleh bersikap ....', ['Rendah hati', 'Sombong / takabur', 'Bersyukur', 'Sabar'], 1, 'Hanya Allah Yang Mahabesar sehingga manusia tidak layak sombong.'),
  ],
  '3-3': [
    s(0, 'Mudah', 'Berbakti dan berbuat baik kepada kedua orang tua dalam Islam disebut ....', ['Birrul walidain', 'Silaturahmi', 'Tawakal', 'Qanaah'], 0, 'Birrul walidain adalah berbakti kepada ibu dan bapak.'),
    s(0, 'Sedang', 'Guru adalah orang tua kita di sekolah, sehingga kita wajib ....', ['Menghormati dan menaati nasihat baiknya', 'Membantah saat dinasihati', 'Mengabaikan tugas sekolah', 'Menyela saat guru berbicara'], 0, 'Menghormati guru membuat ilmu yang diperoleh menjadi berkah.'),
    s(1, 'Sedang', 'Saat berjalan melewati depan orang tua atau guru yang sedang duduk, sikap yang santun adalah ....', ['Berlari kencang', 'Membungkukkan badan sedikit dan mengucap permisi', 'Berteriak memanggil teman', 'Melompat'], 1, 'Kesantunan tampak dari tutur kata dan gerak tubuh.'),
    s(2, 'Sukar', 'Temanmu memiliki pendapat yang berbeda saat diskusi kelompok. Sikap yang tepat adalah ....', ['Memaksa pendapat sendiri', 'Mendengarkan dan menghargai pendapatnya', 'Keluar dari kelompok', 'Mengejek idenya'], 1, 'Menghargai pendapat orang lain menjaga kerukunan.'),
    s(1, 'Mudah', 'Doa untuk kedua orang tua dimulai dengan bacaan ....', ['Allahummaghfirli waliwalidayya...', 'Bismika Allahumma ahya...', 'Subhana rabbiyal a’la...', 'Allahu akbar kabira...'], 0, 'Mendoakan orang tua merupakan bentuk bakti anak saleh.'),
    s(2, 'Sedang', 'Ridha Allah Swt. terletak pada ridha ....', ['Teman sebaya', 'Kedua orang tua', 'Tetangga', 'Diri sendiri'], 1, 'Hadis Nabi: "Ridha Allah tergantung pada ridha orang tua."'),
  ],
  '3-4': [
    s(0, 'Mudah', 'Menahan diri dari makan, minum, dan segala yang membatalkan sejak terbit fajar hingga terbenam matahari disebut ....', ['Salat', 'Puasa', 'Zakat', 'Haji'], 1, 'Puasa dimulai sejak terbit fajar (subuh) hingga terbenam matahari (magrib).'),
    s(0, 'Sedang', 'Berikut ini yang termasuk syarat wajib puasa Ramadan adalah ....', ['Beragama Islam, balig, berakal, dan mampu', 'Makan sahur terlebih dahulu', 'Memakai pakaian putih', 'Membayar zakat fitrah'], 0, 'Syarat wajib puasa: Islam, balig, berakal sehat, dan kuat/mampu.'),
    s(0, 'Sedang', 'Hal yang dapat membatalkan puasa antara lain ....', ['Makan dan minum dengan sengaja di siang hari', 'Tidur di siang hari', 'Membaca Al-Qur’an', 'Gosok gigi di pagi hari'], 0, 'Makan atau minum dengan sengaja membatalkan puasa.'),
    s(1, 'Sedang', 'Salah satu hikmah melaksanakan ibadah puasa Ramadan adalah melatih sikap ....', ['Sabar, jujur, dan peduli fakir miskin', 'Marah dan mengeluh', 'Boros membeli makanan', 'Malas bekerja'], 0, 'Puasa melatih pengendalian diri dan empati sosial.'),
    s(1, 'Mudah', 'Makan dan minum pada waktu dini hari sebelum subuh untuk persiapan puasa disebut ....', ['Berbuka', 'Sahur', 'Imsak', 'Tarawih'], 1, 'Makan sahur disunahkan agar tubuh kuat menjalankan puasa.'),
    s(2, 'Sukar', 'Saat berpuasa, Raka tetap jujur tidak minum meski sedang sendirian di rumah. Sikap Raka menunjukkan bahwa puasa melatih ....', ['Kejujuran karena merasa diawasi Allah', 'Rasa takut pada teman', 'Ketidakpedulian', 'Kesombongan'], 0, 'Puasa mendidik kejujuran karena hanya Allah dan diri kita yang mengetahuinya.'),
  ],
  '3-5': [
    s(0, 'Mudah', 'Masa kehidupan masyarakat Arab sebelum datangnya Islam yang penuh kebodohan moral disebut zaman ....', ['Jahiliah', 'Modern', 'Keemasan', 'Hijrah'], 0, 'Zaman Jahiliah adalah masa kebodohan sebelum ajaran Islam datang.'),
    s(0, 'Sedang', 'Ibu dan ayah Nabi Muhammad saw. bernama ....', ['Siti Aminah dan Abdullah', 'Siti Khadijah dan Abu Thalib', 'Siti Halimah dan Abdul Muthalib', 'Siti Fatimah dan Hamzah'], 0, 'Ayahanda Nabi adalah Abdullah dan ibundanya adalah Siti Aminah.'),
    s(0, 'Sedang', 'Sejak kecil hingga remaja, Nabi Muhammad saw. pernah bekerja sebagai ....', ['Penggembala kambing dan pedagang', 'Nelayan', 'Pandai besi', 'Pembuat patung'], 0, 'Nabi Muhammad saw. menggembala kambing dan berdagang bersama pamannya Abu Thalib.'),
    s(1, 'Mudah', 'Gelar Al-Amin diberikan masyarakat Makkah kepada Nabi Muhammad saw. karena beliau sangat ....', ['Jujur dan dapat dipercaya', 'Kaya raya', 'Kuat berperang', 'Pandai menyanyi'], 0, 'Al-Amin berarti terpercaya.'),
    s(2, 'Sedang', 'Ketika remaja, Nabi Muhammad saw. ikut berdagang ke negeri .... bersama pamannya Abu Thalib.', ['Syam', 'Mesir', 'Yaman', 'Irak'], 0, 'Abu Thalib mengajak Nabi Muhammad saw. berdagang ke negeri Syam.'),
    s(2, 'Sukar', 'Meneladani sifat amanah Nabi Muhammad saw., apabila dititipi pesan oleh guru untuk orang tua maka kita harus ....', ['Menyampaikan pesan tersebut apa adanya', 'Melupakannya', 'Mengubah isi pesan', 'Menyembunyikannya'], 0, 'Amanah berarti menjaga kepercayaan dan menyampaikan pesan dengan benar.'),
  ],
  '3-6': [
    s(0, 'Mudah', 'Salat yang dikerjakan bersama-sama dengan seorang imam dan minimal satu makmum disebut salat ....', ['Munfarid', 'Berjamaah', 'Sunah', 'Qasar'], 1, 'Salat berjamaah dipimpin oleh seorang imam dan diikuti makmum.'),
    s(1, 'Sedang', 'Menurut hadis Nabi Muhammad saw., pahala salat berjamaah lebih utama dibandingkan salat sendirian sebanyak ....', ['7 derajat', '17 derajat', '27 derajat', '70 derajat'], 2, 'Salat berjamaah lebih utama 27 derajat daripada salat sendirian (munfarid).'),
    s(0, 'Sedang', 'Orang yang memimpin pelaksanaan salat berjamaah disebut ....', ['Makmum', 'Imam', 'Khatib', 'Muazin'], 1, 'Imam memimpin gerakan salat dan makmum mengikutinya.'),
    s(1, 'Sedang', 'Barisan salat dalam salat berjamaah disebut .... dan harus diluruskan serta dirapatkan.', ['Saf', 'Mimbar', 'Mihrab', 'Kiblat'], 0, 'Meluruskan dan merapatkan saf termasuk kesempurnaan salat berjamaah.'),
    s(2, 'Mudah', 'Selain mendapat pahala 27 derajat, salat berjamaah di masjid juga mempererat ....', ['Perselisihan', 'Silaturahmi dan persaudaraan', 'Persaingan', 'Kesombongan'], 1, 'Salat berjamaah menumbuhkan ukhuwah dan kebersamaan.'),
    s(2, 'Sukar', 'Jika datang terlambat dan imam sudah rukuk pada rakaat pertama, sikap makmum masbuq yang benar adalah ....', ['Mendahului gerakan imam', 'Takbiratul ihram lalu langsung mengikuti gerakan imam', 'Menunggu hingga salam baru ikut', 'Berteriak kepada imam'], 1, 'Makmum wajib mengikuti gerakan imam secara tertib.'),
  ],
  '3-7': [
    s(0, 'Mudah', 'Beriman kepada kitab-kitab Allah Swt. termasuk Rukun Iman yang ke-....', ['Dua', 'Tiga', 'Empat', 'Lima'], 1, 'Rukun Iman ke-3 adalah iman kepada kitab-kitab Allah Swt.'),
    s(0, 'Sedang', 'Kitab suci Taurat diturunkan oleh Allah Swt. kepada Nabi ....', ['Musa a.s.', 'Daud a.s.', 'Isa a.s.', 'Muhammad saw.'], 0, 'Taurat -> Nabi Musa a.s., Zabur -> Nabi Daud a.s., Injil -> Nabi Isa a.s., Al-Qur’an -> Nabi Muhammad saw.'),
    s(0, 'Sedang', 'Kitab suci Zabur diturunkan kepada Nabi ....', ['Ibrahim a.s.', 'Daud a.s.', 'Musa a.s.', 'Sulaiman a.s.'], 1, 'Kitab Zabur diturunkan kepada Nabi Daud a.s.'),
    s(0, 'Sedang', 'Kitab suci Injil diturunkan kepada Nabi ....', ['Isa a.s.', 'Nuh a.s.', 'Daud a.s.', 'Yusuf a.s.'], 0, 'Kitab Injil diturunkan kepada Nabi Isa a.s.'),
    s(1, 'Sedang', 'Kitab suci terakhir yang menyempurnakan kitab-kitab sebelumnya dan berlaku sepanjang zaman adalah ....', ['Taurat', 'Zabur', 'Injil', 'Al-Qur’an'], 3, 'Al-Qur’an adalah kitab suci penyempurna bagi seluruh umat manusia.'),
    s(2, 'Mudah', 'Wujud kecintaan siswa muslim terhadap Al-Qur’an adalah ....', ['Membaca dan mempelajari artinya setiap hari', 'Menyimpannya di lemari hingga berdebu', 'Melipat-lipat halamannya', 'Meletakkannya di lantai'], 0, 'Al-Qur’an harus dimuliakan, dibaca, dan diamalkan isinya.'),
  ],
  '3-8': [
    s(0, 'Mudah', 'Kalimah tayyibah "Subhanallah" berarti ....', ['Mahasuci Allah', 'Allah Mahabesar', 'Segala puji bagi Allah', 'Jika Allah menghendaki'], 0, 'Subhanallah = Mahasuci Allah.'),
    s(1, 'Sedang', 'Ketika melihat pemandangan alam yang sangat indah atau prestasi teman yang mengagumkan, kita mengucapkan ....', ['Masyaallah', 'Innalillahi', 'Astaghfirullah', 'Na’udzubillah'], 0, 'Masyaallah diucapkan saat kagum atas keindahan ciptaan dan kehendak Allah.'),
    s(1, 'Sedang', 'Saat berjanji akan datang belajar kelompok besok sore, kita sebaiknya mengucapkan ....', ['Insyaallah', 'Alhamdulillah', 'Subhanallah', 'Allahu Akbar'], 0, 'Insyaallah artinya "jika Allah menghendaki", diucapkan saat merencanakan sesuatu di masa depan.'),
    s(0, 'Mudah', 'Kalimah tayyibah "Allahu Akbar" disebut juga bacaan takbir yang artinya ....', ['Allah Mahabesar', 'Allah Maha Esa', 'Mahasuci Allah', 'Segala puji bagi Allah'], 0, 'Allahu Akbar berarti Allah Mahabesar.'),
    s(1, 'Sukar', 'Ketika menyaksikan keajaiban ciptaan Allah atau terkejut melihat kebesaran-Nya, kita dapat bertasbih mengucapkan ....', ['Subhanallah', 'Bismillah', 'Assalamu’alaikum', 'Insyaallah'], 0, 'Subhanallah menyucikan Allah dari segala kekurangan.'),
    s(2, 'Mudah', 'Membiasakan mengucapkan kalimah tayyibah dalam kehidupan sehari-hari membuat hati menjadi ....', ['Tenang dan selalu ingat Allah', 'Gelisah', 'Sombong', 'Lalai'], 0, 'Kalimah tayyibah adalah ucapan baik yang menenangkan jiwa.'),
  ],
  '3-9': [
    s(0, 'Mudah', 'Salat sunah yang dikerjakan mengiringi (sebelum atau sesudah) salat fardu disebut salat ....', ['Rawatib', 'Duha', 'Tahajud', 'Idulfitri'], 0, 'Salat sunah rawatib dikerjakan sebelum (qabliyah) atau sesudah (ba’diyah) salat fardu.'),
    s(0, 'Sedang', 'Salat sunah rawatib yang dikerjakan sebelum salat fardu disebut ....', ['Qabliyah', 'Ba’diyah', 'Tarawih', 'Witir'], 0, 'Qabliyah berarti sebelum salat fardu; ba’diyah berarti sesudah salat fardu.'),
    s(0, 'Sedang', 'Salat sunah rawatib yang paling utama dan tidak pernah ditinggalkan Nabi adalah dua rakaat sebelum ....', ['Subuh', 'Asar', 'Magrib', 'Isya'], 0, 'Salat sunah 2 rakaat sebelum Subuh (qabliyah Subuh) sangat besar keutamaannya.'),
    s(1, 'Sedang', 'Setelah selesai salat Magrib berjamaah, Dani mengerjakan salat sunah rawatib 2 rakaat. Salat Dani termasuk rawatib ....', ['Ba’diyah Magrib', 'Qabliyah Magrib', 'Qabliyah Subuh', 'Ba’diyah Asar'], 0, 'Salat sunah sesudah Magrib disebut Ba’diyah Magrib.'),
    s(1, 'Sukar', 'Salat fardu yang TIDAK memiliki salat sunah rawatib ba’diyah (sesudahnya) adalah ....', ['Subuh dan Asar', 'Zuhur dan Magrib', 'Isya dan Zuhur', 'Magrib dan Isya'], 0, 'Tidak ada salat sunah ba’diyah setelah salat Subuh dan setelah salat Asar.'),
    s(2, 'Mudah', 'Fungsi utama mengerjakan salat sunah rawatib adalah sebagai ....', ['Penyempurna kekurangan salat fardu', 'Pengganti salat fardu', 'Syarat masuk masjid', 'Pengganti puasa'], 0, 'Salat sunah menyempurnakan kekurangan pada salat fardu kita.'),
  ],
  '3-10': [
    s(0, 'Mudah', 'Nabi Muhammad saw. menerima wahyu pertama pada usia 40 tahun di ....', ['Gua Hira', 'Gua Tsur', 'Bukit Uhud', 'Padang Arafah'], 0, 'Nabi Muhammad saw. berkhalwat di Gua Hira dan menerima wahyu Q.S. Al-‘Alaq 1–5.'),
    s(0, 'Sedang', 'Orang yang pertama kali meyakini dan memeluk Islam dari kalangan perempuan adalah istri Nabi bernama ....', ['Siti Khadijah', 'Siti Aisyah', 'Siti Fatimah', 'Siti Halimah'], 0, 'Siti Khadijah r.a. adalah istri tercinta sekaligus orang pertama yang beriman.'),
    s(1, 'Sedang', 'Pada awal dakwah di Makkah, Nabi Muhammad saw. berdakwah secara .... terlebih dahulu kepada keluarga dan sahabat terdekat.', ['Sembunyi-sembunyi', 'Terbuka di pasar', 'Surat menyurat', 'Perang'], 0, 'Dakwah awal dilakukan secara sembunyi-sembunyi (sirriyah) selama sekitar 3 tahun.'),
    s(1, 'Sedang', 'Paman Nabi Muhammad saw. yang paling keras menentang dakwah Islam di Makkah adalah ....', ['Abu Lahab', 'Abu Thalib', 'Hamzah', 'Abbas'], 0, 'Abu Lahab sangat memusuhi dakwah Nabi sehingga namanya diabadikan dalam Surah Al-Lahab.'),
    s(2, 'Sukar', 'Meskipun mendapat cemoohan dan gangguan dari kaum kafir Quraisy, Nabi Muhammad saw. tetap ....', ['Tabah, sabar, dan teguh menyampaikan kebenaran', 'Membalas dengan kemarahan', 'Menghentikan dakwah', 'Meninggalkan keluarganya'], 0, 'Ketabahan dan keteguhan hati Rasulullah menjadi teladan utama umat Islam.'),
    s(2, 'Mudah', 'Jika diejek teman saat berbuat kebaikan di sekolah, sikap meneladani Nabi Muhammad saw. adalah ....', ['Tetap sabar dan terus berbuat baik', 'Berhenti berbuat baik', 'Membalas mengejek', 'Berkelahi'], 0, 'Kesabaran dan akhlak mulia akan mengalahkan keburukan.'),
  ],
};
