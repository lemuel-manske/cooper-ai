import { type Preference } from '../../domain/index.js'

class InMemPreferenceStore {
  private preferences: Map<string, Preference> = new Map();

  constructor() {}

  async get(...alias: string[]): Promise<Preference | null> {
    for (const pref of this.preferences.values()) {
      if (alias.some(a => pref.alias.includes(a))) {
        return pref;
      }
    }
    return null;
  }

  async list(): Promise<Preference[]> {
    return Array.from(this.preferences.values());
  }

  async set(preference: Preference): Promise<void> {
    for (const a of preference.alias) {
      this.preferences.set(a, preference);
    }
  }

  async remove(...alias: string[]): Promise<void> {
    for (const a of alias) {
      this.preferences.delete(a);
    }
  }
}

export {
  InMemPreferenceStore,
}
