export type BoardVoice = 'feminina' | 'masculina' | `device:${string}`;
export const BOARD_VOICE_KEY = 'ludicamente.prancha.voz';
export function parseBoardVoice(value: string | null): BoardVoice {
  return value === 'masculina' || value === 'feminina' || (value?.startsWith('device:') && value.length > 7) ? value as BoardVoice : 'feminina';
}
