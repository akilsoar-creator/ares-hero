export const COL = ['#2ee66b', '#ff3d5a', '#ffd23f', '#3da5ff', '#ff8a2a'];
export const LANE_NAMES = ['verde', 'vermelha', 'amarela', 'azul', 'laranja'];

export const DIFFICULTIES = [
  { nm: 'Fácil', n: 5, gap: 0.55, win: 0.16, chord: 0, hop: 0, lose: 1, over: 0 },
  { nm: 'Médio', n: 5, gap: 0.32, win: 0.14, chord: 0.1, hop: 0.16, lose: 3, over: 0 },
  { nm: 'Difícil', n: 5, gap: 0.17, win: 0.12, chord: 0.18, hop: 0.2, lose: 4, over: 1 },
  { nm: 'Expert', n: 5, gap: 0.11, win: 0.1, chord: 0.28, hop: 0.22, lose: 5, over: 1 },
];

export const KB = {
  solo: {
    f: ['KeyA', 'KeyS', 'KeyJ', 'KeyK', 'KeyL'],
    s: ['ArrowUp', 'ArrowDown', 'Enter'],
    w: ['ShiftLeft', 'ShiftRight'],
    p: ['Space'],
  },
  d1: {
    f: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG'],
    s: ['KeyQ', 'KeyZ'],
    w: ['ShiftLeft'],
    p: ['KeyE'],
  },
  d2: {
    f: ['KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
    s: ['ArrowUp', 'ArrowDown', 'Enter'],
    w: ['ShiftRight'],
    p: ['KeyP'],
  },
};

export const CHARS = [
  { n: 'Ares', skin: '#f1c9a5', hair: '#9b4dff', hs: 0, cl: '#1c1233', acc: '#ffd23f', req: 0 },
  { n: 'Luna', skin: '#e8b68f', hair: '#ff4fa3', hs: 1, cl: '#2a1740', acc: '#ff4fa3', req: 0 },
  { n: 'Rex', skin: '#c68a5e', hair: '#2ee66b', hs: 2, cl: '#0e2a1c', acc: '#2ee66b', req: 0 },
  { n: 'Nyx', skin: '#8d5a3b', hair: '#3da5ff', hs: 3, cl: '#0f1e3a', acc: '#3da5ff', req: 12 },
  { n: 'Kai', skin: '#f6d2b5', hair: '#f4f4ff', hs: 0, cl: '#3a1010', acc: '#ff3d5a', req: 30 },
  { n: 'Vega', skin: '#6f4630', hair: '#ff8a2a', hs: 1, cl: '#1a1a1a', acc: '#ff8a2a', req: 55 },
];

export { GUITARS, SHOP_CATEGORIES } from './guitars';
export { BASSES, BASS_CATEGORIES } from './basses';

export const TIERS = [
  { n: 'Garagem', scene: 9, s: ['m11', 'm10', 'm01', 'm30', 'm29'] },
  { n: 'Bar do rock', scene: 2, s: ['m03', 'm18', 'm19', 'm21', 'm23'] },
  { n: 'Praia ao Pôr do Sol', scene: 6, s: ['m12', 'm13', 'm14', 'm27', 'm28'] },
  { n: 'Festival ao ar livre', scene: 1, s: ['m00', 'm04', 'm05', 'm24', 'm22'] },
  { n: 'Topo de Arranha-Céu', scene: 4, s: ['m15', 'm16', 'm17', 'm25', 'm32'] },
  { n: 'Arena lotada', scene: 0, s: ['m06', 'm20', 'm02', 'm35', 'm33'] },
  { n: 'Vulcão Infernal', scene: 7, s: ['m07', 'm08', 'm09', 'm26', 'm31', 'm34'] },
];

export function getCareerSceneForSong(songId) {
  const tier = TIERS.find((t) => t.s.includes(songId));
  return tier ? tier.scene : 9;
}

export const NEED_SONGS = 3;
export const SCENES = [
  'Arena lotada',
  'Festival ao ar livre',
  'Bar do rock',
  'Restaurante chique',
  'Topo de Arranha-Céu',
  'Floresta Encantada',
  'Praia ao Pôr do Sol',
  'Vulcão Infernal',
  'Estação Espacial',
  'Garagem',
];
export const OUTDOOR_SCENES = new Set([1, 4, 5, 6, 7]);
export const PLAYLISTS = ['Rock', 'Pop', 'Flashback', 'Ares'];
export const PRACTICE_RATES = [0.5, 0.6, 0.7, 0.8, 0.9, 1];
export const STAGE_LIGHTS = ['#ff3d5a', '#3da5ff', '#ffd23f', '#c86bff', '#2ee66b'];
