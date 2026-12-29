import { type Preference } from '../../domain/index.js';

class InMemPreferenceStore {
  private preferences: Map<string, Preference> = new Map();

  constructor() {}

  async get(...aliases: string[]): Promise<Preference | null> {
    for (const pref of this.preferences.values()) {
      if (aliases.some((a) => pref.aliases.includes(a))) {
        return pref;
      }
    }
    return null;
  }

  async list(): Promise<Preference[]> {
    const asSet = new Set(this.preferences.values());

    return Array.from(asSet);
  }

  async set(preference: Preference): Promise<void> {
    for (const a of preference.aliases) {
      this.preferences.set(a, preference);
    }

    for (const key of this.preferences.keys()) {
      if (!preference.aliases.includes(key) && this.preferences.get(key) === preference) {
        this.preferences.delete(key);
      }
    }

    for (const [k, v] of this.preferences.entries()) {
      if (v !== preference && v.aliases.some((a) => preference.aliases.includes(a))) {
        this.preferences.set(k, preference);
      }
    }
  }

  async remove(...aliases: string[]): Promise<void> {
    for (const a of aliases) {
      if (this.preferences.has(a)) {
        const obj = this.preferences.get(a);

        if (obj === undefined) {
          throw new Error('invariant reached');
        }

        await this.remove(...obj.aliases);

        this.preferences.delete(a);

        break;
      }
    }
  }
}

export { InMemPreferenceStore };
