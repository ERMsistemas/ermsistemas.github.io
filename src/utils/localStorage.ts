/** Validate the local preview's persisted arrays before any component consumes them. */
export function parseStoredArray<T>(raw: string | null, isItem: (value: unknown) => value is T, fallback: T[] = []): T[] {
  if (!raw) return fallback;
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) && value.every(isItem) ? value : fallback;
  } catch {
    return fallback;
  }
}
export const isString = (value: unknown): value is string => typeof value === 'string';
export function isGoal(value: unknown): value is {id: string; text: string; done: boolean} {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && typeof item.text === 'string' && typeof item.done === 'boolean';
}
export function isRoutineStep(value: unknown): value is {id: string; e: string; t: string; done?: boolean} {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && typeof item.e === 'string' && typeof item.t === 'string' && (item.done === undefined || typeof item.done === 'boolean');
}
