const STORAGE_KEY = 'bating_user_key';

export function getUserKey(): string {
  if (typeof window === 'undefined') return '';
  let key = localStorage.getItem(STORAGE_KEY);
  if (!key) {
    key = crypto.randomUUID();
    localStorage.setItem(STORAGE_KEY, key);
  }
  return key;
}
