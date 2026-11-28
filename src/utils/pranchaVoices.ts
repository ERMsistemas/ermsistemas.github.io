import { clips as feminine } from '../data/pranchaAudio-feminina';
import { clips as masculine } from '../data/pranchaAudio-masculina';
export type BoardVoice = 'feminina' | 'masculina' | `device:${string}`;
export const BOARD_VOICE_KEY = 'ludicamente.prancha.voz';
export const isPortugueseVoice = (voice: {lang: string}) => /^pt(?:[-_]|$)/i.test(voice.lang);
export function availablePortugueseVoices<T extends {lang: string; voiceURI: string; name: string}>(voices: T[]): T[] {
  const unique = new Map(voices.filter(isPortugueseVoice).map(v => [v.voiceURI, v]));
  return [...unique.values()].sort((a,b) => Number(/^pt[-_]br$/i.test(b.lang)) - Number(/^pt[-_]br$/i.test(a.lang)) || a.name.localeCompare(b.name, 'pt-BR'));
}
export function parseBoardVoice(value: string | null): BoardVoice {
  return value === 'masculina' || value === 'feminina' || (value?.startsWith('device:') && value.length > 7) ? value as BoardVoice : 'feminina';
}
export function boardClip(voice: 'feminina' | 'masculina', phrase: string): string | undefined {
  const clips = voice === 'feminina' ? feminine : masculine;
  return Object.prototype.hasOwnProperty.call(clips, phrase) ? clips[phrase] : undefined;
}
