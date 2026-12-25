import type { LevelArtKey } from './types';

export const GAME_ART: Record<LevelArtKey, { src: string; alt: string }> = {
  title: {
    src: '/src/assets/images/title_oasis_bg_1798176897087.jpg',
    alt: 'Halaman masjid oasis bercahaya dengan kubah toska dan pohon zaitun di pagi hari',
  },
  iman: {
    src: '/src/assets/images/hero_iman_malaikat_1798176898087.jpg',
    alt: 'Langit malam penuh bintang keemasan dan cahaya lembut di atas kubah masjid putih',
  },
  shalat: {
    src: '/src/assets/images/hero_shalat_masjid_1798176898838.jpg',
    alt: 'Anak-anak Muslim Indonesia ceria di halaman masjid bernuansa kayu dan keramik hijau',
  },
  jannah: {
    src: '/src/assets/images/hero_jannah_garden_1798176899148.jpg',
    alt: 'Taman indah penuh sungai jernih, pohon delima, dan paviliun marmer putih di pagi hari',
  },
  scholars: {
    src: '/src/assets/images/hero_heroes_scholars_1798176899150.jpg',
    alt: 'Perpustakaan Baitul Hikmah dengan astrolab kuningan, kompas, globe, dan buku ilmu pengetahuan',
  },
  superhero: {
    src: '/src/assets/images/hero_superhero_muslim_1798176897652.jpg',
    alt: 'Dua anak SD Indonesia mengenakan jubah bintang bulan sabit dengan senyum bangga di depan masjid',
  },
};

export type PalaceStyleId = 'alhambra' | 'modern' | 'klasik';

export const PALACE_STYLE_ART: Record<PalaceStyleId, { src: string; alt: string }> = {
  alhambra: {
    src: '/src/assets/images/palace_style_alhambra_1798179926901.jpg',
    alt: 'Ilustrasi Istana Al-Hamra dengan lengkungan tapal kuda, kolam pantul singa, dan pohon jeruk',
  },
  modern: {
    src: '/src/assets/images/palace_style_modern_1798179931646.jpg',
    alt: 'Ilustrasi Istana Modern masa kini dengan kaca besar, marmer putih, kisi emas, dan kolam renang',
  },
  klasik: {
    src: '/src/assets/images/palace_style_klasik_1798179930227.jpg',
    alt: 'Ilustrasi Istana Kubah Emas Klasik dengan kubah toska besar, empat menara, dan taman mawar',
  },
};

