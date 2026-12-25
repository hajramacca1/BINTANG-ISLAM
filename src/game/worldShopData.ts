export interface PalaceStageDef {
  level: number;
  name: string;
  cost: number;
  description: string;
}

export interface DecorItemDef {
  id: string;
  name: string;
  category: 'lampu' | 'perabot' | 'taman';
  cost: number;
  description: string;
  accentHex: string;
}

export interface GardenTierDef {
  tier: number;
  name: string;
  plots: number;
  cost: number;
  description: string;
}

export interface SeedDef {
  id: string;
  name: string;
  cost: number;
  harvestPoints: number;
  colorHex: string;
  description: string;
}

export const PALACE_STAGES: PalaceStageDef[] = [
  {
    level: 0,
    name: 'Rumah Kayu Sederhana',
    cost: 0,
    description: 'Awal perjalananmu: rumah hangat mungil di tengah kampung yang damai.',
  },
  {
    level: 1,
    name: 'Rumah Batu Beranda Sejuk',
    cost: 80,
    description: 'Dinding batu krem kokoh, atap genteng rapi, dan beranda depan yang teduh.',
  },
  {
    level: 2,
    name: 'Villa Taman Marmer Putih',
    cost: 220,
    description: 'Dua lantai megah dengan lengkungan Islam indah, jendela kaca, dan taman bunga.',
  },
  {
    level: 3,
    name: 'Istana Kubah Toska',
    cost: 420,
    description: 'Kubah toska berkilau, dua menara anggun, dan balkon berukir emas.',
  },
  {
    level: 4,
    name: 'Istana Cahaya Emas Agung',
    cost: 750,
    description: 'Istana impian super megah dengan 4 menara, kubah emas & toska bersinar!',
  },
];

export const DECOR_ITEMS: DecorItemDef[] = [
  {
    id: 'lentera_halaman',
    name: 'Lentera Emas Halaman',
    category: 'lampu',
    cost: 40,
    description: 'Sepasang lentera gantung kuning keemasan di depan pintu rumah.',
    accentHex: '#C98216',
  },
  {
    id: 'lampu_jalan',
    name: 'Lampu Taman Kristal',
    category: 'lampu',
    cost: 65,
    description: '4 tiang lampu bercahaya hangat di sepanjang jalan menuju istana.',
    accentHex: '#E09F1F',
  },
  {
    id: 'karpet_istana',
    name: 'Permadani Merah Istana',
    category: 'perabot',
    cost: 85,
    description: 'Karpet panjang tenun geometris menyambut tamu di jalan utama istana.',
    accentHex: '#B84A2D',
  },
  {
    id: 'meja_kursi',
    name: 'Meja & Kursi Tamu Ukir',
    category: 'perabot',
    cost: 90,
    description: 'Set kursi kayu nyaman dan meja teh hangat untuk menjamu tamu.',
    accentHex: '#8A5607',
  },
  {
    id: 'lampu_bintang',
    name: 'Lampu Bintang Gantung',
    category: 'lampu',
    cost: 110,
    description: 'Deretan lampu bintang keemasan berkilau di sepanjang serambi istana.',
    accentHex: '#E9A320',
  },
  {
    id: 'air_mancur',
    name: 'Air Mancur Marmer',
    category: 'taman',
    cost: 120,
    description: 'Kolam air mancur toska jernih dengan percikan air yang menenangkan.',
    accentHex: '#1A6FA8',
  },
  {
    id: 'gerbang_kubah',
    name: 'Gerbang Lengkung Istana',
    category: 'taman',
    cost: 135,
    description: 'Gerbang megah berlengkung islami sebagai pintu masuk utama halaman.',
    accentHex: '#0D7A67',
  },
  {
    id: 'gazebo_santai',
    name: 'Gazebo Teduh Keluarga',
    category: 'perabot',
    cost: 160,
    description: 'Pendopo taman marmer beratap kubah untuk membaca Al-Qur’an & bersantai.',
    accentHex: '#0E7C5B',
  },
];

export const GARDEN_TIERS: GardenTierDef[] = [
  {
    tier: 0,
    name: 'Kebun Awal (6 Petak)',
    plots: 6,
    cost: 0,
    description: 'Lahan kebun mungil siap ditanami bunga dan buah pertamamu.',
  },
  {
    tier: 1,
    name: 'Kebun Taman Tengah (12 Petak)',
    plots: 12,
    cost: 120,
    description: 'Perluasan tanah kebun jadi 2 kali lebih luas untuk pohon buah!',
  },
  {
    tier: 2,
    name: 'Tanah Kebun Raya (20 Petak)',
    plots: 20,
    cost: 260,
    description: 'Tanah kebun super luas yang indah dengan pagar kayu rapi.',
  },
];

export const SEED_CATALOG: SeedDef[] = [
  {
    id: 'melati',
    name: 'Bunga Melati',
    cost: 20,
    harvestPoints: 15,
    colorHex: '#E07A8C',
    description: 'Bunga wangi berwarna merah muda & putih penghias kebun.',
  },
  {
    id: 'kurma',
    name: 'Pohon Kurma',
    cost: 45,
    harvestPoints: 30,
    colorHex: '#A66A2C',
    description: 'Pohon kurma rimbun penuh buah manis berkah.',
  },
  {
    id: 'delima',
    name: 'Pohon Delima',
    cost: 60,
    harvestPoints: 40,
    colorHex: '#C84B31',
    description: 'Pohon buah delima merah segar yang disebutkan di taman surga.',
  },
  {
    id: 'zaitun',
    name: 'Pohon Zaitun',
    cost: 80,
    harvestPoints: 55,
    colorHex: '#4F7A4D',
    description: 'Pohon zaitun hijau perak yang membawa kedamaian.',
  },
  {
    id: 'emas',
    name: 'Pohon Buah Emas',
    cost: 125,
    harvestPoints: 85,
    colorHex: '#E9A320',
    description: 'Pohon kebaikan istimewa yang bersinar berkah untuk istanamu.',
  },
];

export interface PalaceStyleDef {
  id: 'alhambra' | 'modern' | 'klasik';
  name: string;
  origin: string;
  description: string;
  accentHex: string;
}

export const PALACE_STYLES: PalaceStyleDef[] = [
  {
    id: 'alhambra',
    name: 'Istana Al-Hamra',
    origin: 'Inspirasi Andalusia, Spanyol',
    description: 'Lengkungan tapal kuda berukir gading, dinding terakota hangat, genteng merah, dan kolam taman jeruk yang tenang.',
    accentHex: '#B84A2D',
  },
  {
    id: 'modern',
    name: 'Istana Modern Masa Kini',
    origin: 'Arsitektur Islam Kontemporer',
    description: 'Marmer putih minimalis, kaca tinggi bercahaya, kisi emas geometris, taman atap hijau, dan kolam modern.',
    accentHex: '#1A6FA8',
  },
  {
    id: 'klasik',
    name: 'Istana Kubah Emas Klasik',
    origin: 'Inspirasi Peradaban Timur & Nusantara',
    description: 'Kubah toska bergaris emas megah, empat menara menjulang dengan bulan sabit, dan serambi marmer anggun.',
    accentHex: '#0D7A67',
  },
];

export interface CityFacilityDef {
  id: string;
  name: string;
  group: 'kota' | 'pertahanan';
  cost: number;
  requiresLeader?: boolean;
  description: string;
  accentHex: string;
}

export const CITY_FACILITIES: CityFacilityDef[] = [
  {
    id: 'kompleks_pasar',
    name: 'Kompleks Pasar & Pertokoan',
    group: 'kota',
    cost: 110,
    description: '4 ruko & kios warna-warni (Toko Roti, Buku, Kain Muslim & Buah Segar) di sisi barat kota.',
    accentHex: '#C98216',
  },
  {
    id: 'kolam_renang',
    name: 'Kolam Renang Modern',
    group: 'kota',
    cost: 140,
    description: 'Kolam renang keramik biru jernih, payung santai, kursi berjemur, dan papan loncat.',
    accentHex: '#1A6FA8',
  },
  {
    id: 'restoran_halal',
    name: 'Restoran Halal & Kafe',
    group: 'kota',
    cost: 150,
    description: 'Restoran 2 lantai kayu & kaca hangat dengan teras makan luar dan lampu gantung.',
    accentHex: '#B84A2D',
  },
  {
    id: 'taman_bunga_raya',
    name: 'Alun-Alun & Taman Bermain',
    group: 'kota',
    cost: 130,
    description: 'Arena perosotan, ayunan ceria, serta petak bunga warna-warni untuk seluruh anak kota.',
    accentHex: '#0E7C5B',
  },
  {
    id: 'menara_jam',
    name: 'Menara Jam & Perpustakaan',
    group: 'kota',
    cost: 185,
    description: 'Ikon kota tinggi lengkap dengan jam emas besar dan aula perpustakaan ilmuwan Muslim.',
    accentHex: '#0D7A67',
  },
  {
    id: 'benteng_kota',
    name: 'Benteng Pertahanan Kota',
    group: 'pertahanan',
    cost: 210,
    requiresLeader: true,
    description: 'Tembok batu kokoh mengelilingi kota lengkap dengan 4 menara jaga dan panji zamrud.',
    accentHex: '#5C6670',
  },
  {
    id: 'prajurit_jaga',
    name: 'Prajurit & Tentara Penjaga',
    group: 'pertahanan',
    cost: 175,
    requiresLeader: true,
    description: '4 prajurit gagah ramah berpatroli menjaga keamanan gerbang benteng dan istana.',
    accentHex: '#0D7A67',
  },
  {
    id: 'mobil_kota',
    name: 'Mobil Keluarga & Kota',
    group: 'pertahanan',
    cost: 165,
    requiresLeader: true,
    description: '3 mobil warna-warni berjalan mulus mengitari jalan raya melingkar kota.',
    accentHex: '#C84B31',
  },
  {
    id: 'helikopter_kota',
    name: 'Helikopter Penyelamat',
    group: 'pertahanan',
    cost: 230,
    requiresLeader: true,
    description: 'Helikopter bermotif zamrud-emas dengan baling-baling berputar terbang memantau kota.',
    accentHex: '#1A6FA8',
  },
  {
    id: 'pesawat_kota',
    name: 'Pesawat Terbang Kota',
    group: 'pertahanan',
    cost: 280,
    requiresLeader: true,
    description: 'Pesawat terbang anggun melayang tinggi di langit cerah di atas istanamu.',
    accentHex: '#0B6C5B',
  },
];

export const NPC_PROFILES = [
  {
    id: 'pengemis' as const,
    name: 'Bapak Hasan',
    role: 'Sedekah & Berbagi',
    greeting: 'Assalamu’alaikum Nak, bolehkah Bapak dibantu makanan, uang, atau baju?',
    x: -11,
    z: 8,
    accentHex: '#C98216',
  },
  {
    id: 'terjatuh' as const,
    name: 'Kakek Karim',
    role: 'Menolong Sesama',
    greeting: 'Aduh... kaki Kakek terpeleset, belanjaan jatuh semua. Mau bantu Kakek?',
    x: 11,
    z: 8.5,
    accentHex: '#B84A2D',
  },
  {
    id: 'ustaz' as const,
    name: 'Ustaz Bilal',
    role: 'Shalat & Ibadah',
    greeting: 'Assalamu’alaikum! Mari jaga shalat tepat waktu dan rajin beribadah.',
    x: -14,
    z: -6,
    accentHex: '#0D7A67',
  },
  {
    id: 'teman' as const,
    name: 'Nadia',
    role: 'Aurat, Sopan & Jujur',
    greeting: 'Hai! Aku punya banyak kisah seru tentang jujur, sopan, dan menutup aurat!',
    x: 13,
    z: -5,
    accentHex: '#1A6FA8',
  },
  {
    id: 'pekebun' as const,
    name: 'Pak Umar',
    role: 'Alam & Kebun Luas',
    greeting: 'Lihat kebun subur ini! Yuk rawat alam dan tanam lebih banyak pohon kebaikan.',
    x: 1.5,
    z: 14,
    accentHex: '#0E7C5B',
  },
  {
    id: 'toko' as const,
    name: 'Bu Aisyah',
    role: 'Toko Istana & Lentera',
    greeting: 'Tukar poin pahalamu di sini untuk membangun istana indah, lampu, dan kebun!',
    x: -5.5,
    z: 2.5,
    accentHex: '#9E640B',
  },
];
