import { NEED_SONGS, TIERS } from '../data/constants';
import { SONGS_BY_ID } from '../data/songs';

export function store(key, value) {
  try {
    if (value === undefined) {
      const raw = localStorage.getItem(key);
      return raw === null ? undefined : JSON.parse(raw);
    }
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return undefined;
  }
}

export function formatTime(seconds) {
  const safe = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  return `${Math.floor(safe / 60)}:${String(Math.floor(safe % 60)).padStart(2, '0')}`;
}

export function keyLabel(code) {
  if (code.startsWith('Key')) return code.slice(3);
  if (code === 'Semicolon') return 'Ç';
  return code;
}

export function rateStars(ratio) {
  return ratio >= 0.9 ? 5 : ratio >= 0.78 ? 4 : ratio >= 0.62 ? 3 : ratio >= 0.42 ? 2 : 1;
}

export function getTotalStars(career) {
  return Object.values(career?.stars || {}).reduce((acc, val) => acc + val, 0);
}

export function isUnlocked(item, totalStars, ownedGuitars = []) {
  if (item.price > 0) {
    return ownedGuitars.includes(item.id);
  }
  return totalStars >= (item.req || 0);
}

export function getTierStars(tierIndex, career) {
  const stars = career?.stars || {};
  return TIERS[tierIndex].s.reduce((acc, id) => {
    const name = SONGS_BY_ID[id]?.name || id;
    return acc + (stars[name] || 0);
  }, 0);
}

export function getTierCompleted(tierIndex, career) {
  const stars = career?.stars || {};
  return TIERS[tierIndex].s.filter((id) => {
    const name = SONGS_BY_ID[id]?.name || id;
    return (stars[name] || 0) >= 1;
  }).length;
}

export function isTierOpen(tierIndex, career) {
  return tierIndex === 0 || getTierCompleted(tierIndex - 1, career) >= NEED_SONGS;
}

export function getRecordedChartKey(songName, diffIndex) {
  return `ch|${songName}|${diffIndex}`;
}

export function hasRecordedChart(songName, diffIndex) {
  return !!store(getRecordedChartKey(songName, diffIndex));
}

export function getRecordKey(diffIndex, songName) {
  return `rec${diffIndex}${songName}`;
}
