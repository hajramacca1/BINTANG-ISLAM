import type { DailyScenario } from './types';

export const DAILY_SCENARIOS: DailyScenario[] = [
  {
    id: 'sim-subuh',
    timeLabel: '05.00',
    period: 'Subuh',
    title: 'Selimut Hangat vs Panggilan Subuh',
    situation:
      'Alarm berbunyi dan azan Subuh terdengar lembut. Udara pagi sangat sejuk, selimutmu terasa hangat sekali. Kamu masih mengantuk, tapi ayah sudah mengetuk pintu pelan.',
    challengeNote: 'Tantangan: Melawan rasa kantuk demi panggilan pertama pagi ini.',
    artKey: 'shalat',
    choices: [
      {
        id: 's1-a',
        label: 'Langsung bangun, baca doa bangun tidur, wudhu, lalu shalat Subuh',
        detail: 'Meski sedikit mengantuk, langsung bergerak mengalahkan malas.',
        pahala: 40,
        tier: 'utama',
        feedbackTitle: 'MasyaAllah, Juara Pagi!',
        feedbackBody:
          'Pagi yang dimulai dengan doa dan shalat Subuh membuat pikiranmu segar, hati tenang, dan Allah menjaga langkahmu sepanjang hari!',
        hikmah: 'Shalat Subuh lebih baik dari dunia dan seisinya.',
      },
      {
        id: 's1-b',
        label: 'Bangun setelah 10 menit rebahan, lalu shalat sebelum matahari terbit',
        detail: 'Tetap mengerjakan shalat, meski sedikit menunda.',
        pahala: 20,
        tier: 'biasa',
        feedbackTitle: 'Alhamdulillah, Tetap Shalat!',
        feedbackBody:
          'Syukur kamu tetap bangun dan shalat Subuh. Besok kita coba lebih cepat lagi agar pahalanya makin berlimpah!',
        hikmah: 'Shalat tepat waktu membuka pintu berkah pagi.',
      },
      {
        id: 's1-c',
        label: 'Matikan alarm lalu lanjut tidur sampai jam sekolah',
        detail: 'Terlewat shalat Subuh karena memilih selimut.',
        pahala: 0,
        tier: 'keliru',
        feedbackTitle: 'Yuk Belajar dari Pagi Ini',
        feedbackBody:
          'Jangan sedih, ya! Jika terlewat karena ketiduran, segera beristighfar dan shalat saat terbangun. Malam nanti tidur lebih awal agar kuat bangun Subuh!',
        hikmah: 'Tidur cukup di malam hari membantu kita sigap saat Subuh.',
      },
    ],
  },
  {
    id: 'sim-berangkat',
    timeLabel: '06.30',
    period: 'Pagi di Rumah',
    title: 'Sarapan dan Membantu Ibu',
    situation:
      'Kamu sudah memakai seragam rapi dan tidak sabar menonton kartun 5 menit sebelum berangkat. Tiba-tiba ibu kewalahan menyiapkan bekal adik yang masih kecil.',
    challengeNote: 'Tantangan: Memilih menolong ibu dibanding menonton kartun.',
    artKey: 'title',
    choices: [
      {
        id: 's2-a',
        label: 'Membantu membawa kotak bekal adik & cium tangan ayah ibu',
        detail: 'Melepas waktu kartun demi meringankan pekerjaan ibu.',
        pahala: 35,
        tier: 'utama',
        feedbackTitle: 'Hebat! Anak Berbakti',
        feedbackBody:
          'Senyum bahagia ibu saat kamu bantu adalah salah satu hadiah pahala terbesar di pagi hari. Berangkat sekolah pun terasa ringan!',
        hikmah: 'Doa orang tua adalah kekuatan rahasia anak hebat.',
      },
      {
        id: 's2-b',
        label: 'Merapikan piring sarapan sendiri lalu pamit dengan salam',
        detail: 'Mandiri mengurus barang sendiri.',
        pahala: 20,
        tier: 'biasa',
        feedbackTitle: 'Bagus! Sudah Mandiri',
        feedbackBody:
          'Merapikan bekas makan sendiri sudah sangat membantu ibu. Lain kali boleh juga tawarkan bantuan kecil untuk adik.',
        hikmah: 'Kemandirian adalah ciri anak Muslim tangguh.',
      },
      {
        id: 's2-c',
        label: 'Tetap fokus menonton kartun lalu terburu-buru tanpa salam',
        detail: 'Lupa berterima kasih dan lupa pamit.',
        pahala: 0,
        tier: 'keliru',
        feedbackTitle: 'Kesempatan Memperbaiki Besok',
        feedbackBody:
          'Tidak apa-apa untuk belajar. Saat pulang sekolah nanti, peluk ibu, minta maaf, dan ucapkan terima kasih atas sarapannya ya!',
        hikmah: 'Mengucapkan salam saat pergi mendatangkan perlindungan Allah.',
      },
    ],
  },
  {
    id: 'sim-ulangan',
    timeLabel: '08.30',
    period: 'Kelas',
    title: 'Ujian Jujur di Bangku Belakang',
    situation:
      'Ada 1 soal matematika yang sulit sekali saat ulangan harian! Teman di sebelahmu menaruh lembar jawabannya terbuka lebar sehingga kamu bisa melihatnya dengan mudah.',
    challengeNote: 'Tantangan Berat: Jujur saat tidak ada guru yang melihat.',
    artKey: 'scholars',
    choices: [
      {
        id: 's3-a',
        label: 'Menjaga pandangan, membaca Bismillah, dan kerjakan sebisanya dengan jujur',
        detail: 'Menolak mencontek meski takut nilainya kurang sempurna.',
        pahala: 50,
        tier: 'utama',
        feedbackTitle: 'Pahala Besar! Kamu Al-Amin Cilik!',
        feedbackBody:
          'Luar biasa! Kamu lulus ujian yang lebih besar dari ulangan matematika—yaitu ujian kejujuran di hadapan Allah! Ingat, Nabi juga bergelar Al-Amin.',
        hikmah: 'Nilai jujur 75 jauh lebih mulia daripada nilai 100 hasil mencontek.',
      },
      {
        id: 's3-b',
        label: 'Minta petunjuk umum ke guru tanpa menanyakan jawaban',
        detail: 'Berusaha mencari cara yang tetap sopan dan jujur.',
        pahala: 30,
        tier: 'biasa',
        feedbackTitle: 'Langkah Cerdas dan Jujur',
        feedbackBody:
          'Bertanya dengan sopan kepada guru tentang maksud soal adalah cara yang baik dan tetap menjaga kejujuran.',
        hikmah: 'Ilmu yang jujur akan menempel kuat di ingatan.',
      },
      {
        id: 's3-c',
        label: 'Mengintip sebentar jawaban teman karena takut dimarahi',
        detail: 'Tergoda mengambil jalan pintas yang tidak jujur.',
        pahala: 0,
        tier: 'keliru',
        feedbackTitle: 'Hati Kecil Kita Tahu yang Benar',
        feedbackBody:
          'Rasa tidak nyaman di dada setelah mencontek adalah tanda hatimu sebenarnya mencintai kebaikan. Yuk jujur pada guru atau bertekad belajar lebih rajin!',
        hikmah: 'Allah selalu melihat kita bahkan saat sendirian.',
      },
    ],
  },
  {
    id: 'sim-istirahat',
    timeLabel: '10.00',
    period: 'Istirahat Kantin',
    title: 'Uang Terjatuh di Dekat Kantin',
    situation:
      'Saat mau membeli jajanan kesukaanmu, kamu melihat selembar uang Rp10.000 tergeletak di lantai kantin. Tidak ada yang memperhatikan, dan uang itu cukup untuk membeli mainan keren!',
    challengeNote: 'Tantangan Berat: Mengembalikan hak orang lain.',
    artKey: 'jannah',
    choices: [
      {
        id: 's4-a',
        label: 'Ambil uang itu dan segera serahkan ke guru piket untuk diumumkan',
        detail: 'Menjaga amanah agar kembali ke pemiliknya.',
        pahala: 45,
        tier: 'utama',
        feedbackTitle: 'MasyaAllah, Ksatria Amanah!',
        feedbackBody:
          'Mungkin pemilik uang itu sedang panik karena itu uang jajan dan ongkos pulangnya. Allah pasti membalas kejujuranmu dengan berkah berlipat!',
        hikmah: 'Menjaga hak orang lain membuat rezeki kita bersih dan berkah.',
      },
      {
        id: 's4-b',
        label: 'Tanya ke beberapa teman di sekitar apakah itu uang mereka',
        detail: 'Berusaha mencari pemiliknya sendiri.',
        pahala: 25,
        tier: 'biasa',
        feedbackTitle: 'Niat yang Baik!',
        feedbackBody:
          'Mencari pemiliknya itu hebat. Jika tidak ada yang mengaku, pastikan segera titipkan ke guru piket supaya aman ya.',
        hikmah: 'Berhati-hati dalam amanah adalah tanda kedewasaan.',
      },
      {
        id: 's4-c',
        label: 'Masukkan ke saku sendiri lalu langsung jajan',
        detail: 'Mengambil barang yang bukan hak kita.',
        pahala: 0,
        tier: 'keliru',
        feedbackTitle: 'Belajar Menjaga Amanah',
        feedbackBody:
          'Ingat, setiap barang yang bukan milik kita tidak boleh dipakai sendiri. Jika terlanjur, kita bisa mengembalikan nilainya lewat guru atau sedekah dengan niat memperbaiki.',
        hikmah: 'Keberkahan lebih penting daripada jumlah.',
      },
    ],
  },
  {
    id: 'sim-dzuhur',
    timeLabel: '12.15',
    period: 'Dzuhur',
    title: 'Berbagi Bekal dan Shalat Berjamaah',
    situation:
      'Azan Dzuhur berkumandang di mushala sekolah. Di saat yang sama, seorang teman kelas terlihat lesu di pojok karena lupa membawa uang saku dan bekal.',
    challengeNote: 'Tantangan: Memperhatikan teman yang butuh sambil menjaga shalat.',
    artKey: 'superhero',
    choices: [
      {
        id: 's5-a',
        label: 'Membagi separuh bekal dengannya lalu mengajaknya shalat Dzuhur berjamaah',
        detail: 'Sedekah makanan sekaligus mengajak dalam kebaikan.',
        pahala: 50,
        tier: 'utama',
        feedbackTitle: 'Dua Pahala Super Sekaligus!',
        feedbackBody:
          'MasyaAllah! Kamu menolong teman yang lapar sekaligus meraih pahala shalat berjamaah yang dilipatgandakan 27 derajat!',
        hikmah: 'Berbagi tidak pernah mengurangi rezeki, justru menambah keberkahan.',
      },
      {
        id: 's5-b',
        label: 'Langsung shalat Dzuhur tepat waktu, lalu menyapa teman itu sesudahnya',
        detail: 'Menjaga shalat dengan tertib dan ramah.',
        pahala: 25,
        tier: 'biasa',
        feedbackTitle: 'Bagus Sekali!',
        feedbackBody:
          'Kamu sudah menjaga shalat Dzuhur dengan baik. Jika ada kelebihan bekal, berbagi sedikit akan membuat senyum teman makin lebar!',
        hikmah: 'Peka terhadap sekitar adalah sifat Super Hero Islam.',
      },
      {
        id: 's5-c',
        label: 'Makan sendiri dengan lahap lalu mengobrol sampai waktu shalat hampir habis',
        detail: 'Kurang peduli pada teman dan menunda ibadah.',
        pahala: 0,
        tier: 'keliru',
        feedbackTitle: 'Yuk Lebih Peka Besok!',
        feedbackBody:
          'Kadang kita terlalu asyik sendiri sampai lupa melihat teman di sekitar. Lain kali, lirik kanan kiri ya—mungkin ada yang butuh bantuan kita!',
        hikmah: 'Sebaik-baik manusia adalah yang paling bermanfaat bagi sesama.',
      },
    ],
  },
  {
    id: 'sim-ashar',
    timeLabel: '15.30',
    period: 'Ashar',
    title: 'Menahan Marah saat Bermain',
    situation:
      'Sore itu kamu sedang bermain bola atau lompat tali bersama teman. Tiba-tiba temanmu menyenggol kakimu tanpa sengaja sampai kamu terjatuh dan lututmu lecet sedikit.',
    challengeNote: 'Tantangan: Mengendalikan emosi ketika merasa kesal dan sakit.',
    artKey: 'iman',
    choices: [
      {
        id: 's6-a',
        label: 'Tarik napas, ucapkan Istighfar, dan maafkan teman yang meminta maaf',
        detail: 'Menunjukkan kekuatan terhebat: menahan amarah!',
        pahala: 45,
        tier: 'utama',
        feedbackTitle: 'Kamu Lebih Kuat dari Pegulat!',
        feedbackBody:
          'Nabi Muhammad SAW bersabda bahwa orang yang paling kuat bukanlah yang menang berkelahi, melainkan yang mampu menahan diri saat marah!',
        hikmah: 'Memaafkan membuat hati ringan dan persahabatan makin erat.',
      },
      {
        id: 's6-b',
        label: 'Duduk diam menenangkan diri sebentar sampai rasa sakit berkurang',
        detail: 'Tidak membalas, butuh waktu untuk tenang.',
        pahala: 25,
        tier: 'biasa',
        feedbackTitle: 'Kendali Diri yang Baik!',
        feedbackBody:
          'Menjauh sejenak untuk menenangkan hati adalah cara cerdas menghindari pertengkaran.',
        hikmah: 'Saat marah, diam dan duduk membantu meredakan emosi.',
      },
      {
        id: 's6-c',
        label: 'Berteriak marah dan langsung mendorong balik teman tersebut',
        detail: 'Emosi meledak karena belum sempat menarik napas.',
        pahala: 0,
        tier: 'keliru',
        feedbackTitle: 'Ayo Belajar Teknik Tenang',
        feedbackBody:
          'Merasa sakit memang membuat kesal, itu manusiawi. Tapi membalas hanya membuat masalah bertambah. Besok jika kesal, coba ucapkan "Astaghfirullah" dan tarik napas 3 kali!',
        hikmah: 'Menahan amarah adalah kunci menuju Surga.',
      },
    ],
  },
  {
    id: 'sim-maghrib',
    timeLabel: '18.10',
    period: 'Maghrib',
    title: 'Shalat, Ngaji & Cerita Bersama Keluarga',
    situation:
      'Matahari sudah terbenam. Ada tayangan seru di televisi tepat pukul 18.15, sementara jadwalmu bersama keluarga adalah shalat Maghrib lalu membaca Al-Qur’an beberapa ayat.',
    challengeNote: 'Tantangan: Mematikan layar untuk waktu istimewa bersama Allah.',
    artKey: 'shalat',
    choices: [
      {
        id: 's7-a',
        label: 'Matikan TV, shalat Maghrib berjamaah, dan membaca Al-Qur’an 1 halaman',
        detail: 'Mendahulukan cahaya Al-Qur’an di waktu senja.',
        pahala: 45,
        tier: 'utama',
        feedbackTitle: 'Rumahmu Bercahaya!',
        feedbackBody:
          'MasyaAllah! Setiap satu huruf Al-Qur’an yang kamu baca bernilai sepuluh kebaikan. Hati jadi super adem dan rumah terasa penuh berkah.',
        hikmah: 'Satu huruf Al-Qur’an = 1 kebaikan yang dilipatgandakan menjadi 10.',
      },
      {
        id: 's7-b',
        label: 'Shalat Maghrib dulu, lalu baca 3 ayat pendek sebelum makan malam',
        detail: 'Tetap konsisten meski sedikit.',
        pahala: 25,
        tier: 'biasa',
        feedbackTitle: 'Konsisten itu Hebat!',
        feedbackBody:
          'Allah sangat menyukai amal baik yang dilakukan rutin setiap hari meskipun sedikit. Terus pertahankan ya!',
        hikmah: 'Sedikit tetapi rutin jauh lebih baik daripada jarang.',
      },
      {
        id: 's7-c',
        label: 'Menonton TV terus sampai selesai lalu lupa mengaji',
        detail: 'Melewatkan waktu emas bersama Al-Qur’an.',
        pahala: 0,
        tier: 'keliru',
        feedbackTitle: 'Yuk Atur Waktu Layar',
        feedbackBody:
          'Hiburan boleh dinikmati, tapi jangan sampai mencuri waktu kita dengan Allah dan keluarga. Besok kita shalat dan ngaji dulu baru istirahat!',
        hikmah: 'Waktu Maghrib adalah waktu paling teduh untuk berdoa.',
      },
    ],
  },
  {
    id: 'sim-isya',
    timeLabel: '20.30',
    period: 'Malam Sebelum Tidur',
    title: 'Menutup Hari dengan Syukur & Doa',
    situation:
      'Semua PR selesai dan tas sekolah sudah siap. Rasa kantuk mulai datang. Di sela rasa lelah, masih ada waktu 2 menit sebelum lampu kamar dimatikan.',
    challengeNote: 'Tantangan: Menutup hari tanpa melupakan Allah dan orang tua.',
    artKey: 'iman',
    choices: [
      {
        id: 's8-a',
        label: 'Shalat Isya tepat waktu, maafkan semua orang, baca doa tidur & doakan orang tua',
        detail: 'Hati bersih sebelum terlelap.',
        pahala: 45,
        tier: 'utama',
        feedbackTitle: 'Tidurmu Dijaga Malaikat!',
        feedbackBody:
          'Luar biasa! Menutup malam dengan hati pemaaf, doa tidur, dan doa untuk ayah ibu menjadikan istirahatmu juga bernilai ibadah.',
        hikmah: 'Memaafkan sebelum tidur membuat esok pagi penuh senyuman.',
      },
      {
        id: 's8-b',
        label: 'Sudah shalat Isya dan langsung membaca Bismika Allahumma ahya wa amut',
        detail: 'Menjaga doa tidur singkat.',
        pahala: 25,
        tier: 'biasa',
        feedbackTitle: 'Selamat Tidur Nyenyak!',
        feedbackBody:
          'Alhamdulillah! Besok tambahkan doa singkat untuk kesehatan dan kebahagiaan ayah ibu juga ya.',
        hikmah: 'Doa adalah hadiah paling manis untuk orang tersayang.',
      },
      {
        id: 's8-c',
        label: 'Langsung tertidur sambil masih kesal pada teman dan lupa berdoa',
        detail: 'Lupa membersihkan hati sebelum istirahat.',
        pahala: 0,
        tier: 'keliru',
        feedbackTitle: 'Besok Malam Kita Coba Lagi!',
        feedbackBody:
          'Tidur dengan hati tenang membuat mimpimu lebih indah. Ingat, setiap hari baru adalah lembaran putih yang siap kamu isi kebaikan!',
        hikmah: 'Setiap pagi adalah kesempatan baru menjadi lebih baik.',
      },
    ],
  },
];
