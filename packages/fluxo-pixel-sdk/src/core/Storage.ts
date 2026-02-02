const STORAGE_PREFIX = 'fluxo_';

export class Storage {
  private static isAvailable(): boolean {
    try {
      const test = '__fluxo_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  static get<T>(key: string): T | null {
    if (!this.isAvailable()) return null;

    try {
      const item = localStorage.getItem(STORAGE_PREFIX + key);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  }

  static set<T>(key: string, value: T): void {
    if (!this.isAvailable()) return;

    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch {
      // Storage full or unavailable
    }
  }

  static remove(key: string): void {
    if (!this.isAvailable()) return;
    localStorage.removeItem(STORAGE_PREFIX + key);
  }
}
