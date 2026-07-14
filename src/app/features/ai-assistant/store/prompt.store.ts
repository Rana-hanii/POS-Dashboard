import { computed, Injectable, signal } from '@angular/core';

import {
  DEFAULT_SUGGESTED_PROMPTS,
  type OpsSuggestedPrompt,
} from '../models/ai-ops-chat.model';

const FAVORITES_KEY = 'sahm-ai-ops-favorite-prompts';
const RECENT_KEY = 'sahm-ai-ops-recent-prompts';

@Injectable({ providedIn: 'root' })
export class PromptStore {
  private readonly _prompts = signal<readonly OpsSuggestedPrompt[]>([...DEFAULT_SUGGESTED_PROMPTS]);
  private readonly _favoriteIds = signal<readonly string[]>(this.readFavorites());
  private readonly _recent = signal<readonly OpsSuggestedPrompt[]>(this.readRecent());

  readonly prompts = this._prompts.asReadonly();
  readonly favoriteIds = this._favoriteIds.asReadonly();
  readonly recent = this._recent.asReadonly();

  readonly favorites = computed(() => {
    const ids = new Set(this._favoriteIds());
    return this._prompts().filter(p => ids.has(p.id));
  });

  setPrompts(prompts: readonly OpsSuggestedPrompt[]): void {
    this._prompts.set(prompts.length ? prompts : [...DEFAULT_SUGGESTED_PROMPTS]);
  }

  toggleFavorite(id: string): void {
    this._favoriteIds.update(ids => {
      const next = ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id];
      this.writeFavorites(next);
      return next;
    });
  }

  addRecent(prompt: OpsSuggestedPrompt): void {
    this._recent.update(list => {
      const next = [prompt, ...list.filter(p => p.id !== prompt.id)].slice(0, 8);
      this.writeRecent(next);
      return next;
    });
  }

  private readFavorites(): string[] {
    try {
      if (typeof localStorage === 'undefined') return [];
      const raw = localStorage.getItem(FAVORITES_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  }

  private writeFavorites(ids: readonly string[]): void {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
    } catch {
      /* ignore */
    }
  }

  private readRecent(): OpsSuggestedPrompt[] {
    try {
      if (typeof localStorage === 'undefined') return [];
      const raw = localStorage.getItem(RECENT_KEY);
      return raw ? (JSON.parse(raw) as OpsSuggestedPrompt[]) : [];
    } catch {
      return [];
    }
  }

  private writeRecent(prompts: readonly OpsSuggestedPrompt[]): void {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(RECENT_KEY, JSON.stringify(prompts));
    } catch {
      /* ignore */
    }
  }
}
