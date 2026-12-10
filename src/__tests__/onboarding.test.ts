import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_ANSWERS,
  completeOnboarding,
  isOnboarded,
  loadPrefs,
  postAuthPath,
  recommendProgram,
  safeNextPath,
} from '@/lib/onboarding';
import { loadProfile } from '@/lib/sthenox';

describe('onboarding', () => {
  beforeEach(() => {
    // Storage in memoria: l'ambiente node non ha un localStorage affidabile
    const store = new Map<string, string>();
    vi.stubGlobal('window', {});
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    });
  });

  it('sends new accounts to /welcome and keeps the destination', () => {
    expect(postAuthPath('a@b.it')).toBe('/welcome');
    expect(postAuthPath('a@b.it', '/cart')).toBe('/welcome?next=%2Fcart');
  });

  it('rejects external redirects', () => {
    expect(postAuthPath('a@b.it', '//evil.com')).toBe('/welcome');
    expect(safeNextPath('https://evil.com')).toBe('/dashboard');
    expect(safeNextPath('/cart')).toBe('/cart');
    expect(postAuthPath('a@b.it', '/welcome')).toBe('/welcome');
    expect(safeNextPath('/welcome')).toBe('/dashboard');
  });

  it('completing saves prefs, the coach profile and the per-account flag', () => {
    completeOnboarding('A@B.it', { ...DEFAULT_ANSWERS, equipment: 'nessuna', injuries: ' polso ' });
    expect(isOnboarded('a@b.it')).toBe(true);
    expect(isOnboarded('other@b.it')).toBe(false);
    expect(postAuthPath('a@b.it', '/cart')).toBe('/cart');
    expect(loadPrefs()?.equipment).toBe('nessuna');
    expect(loadProfile()).toMatchObject({ equipment: 'Zero', injuries: 'polso', level: 'principiante' });
  });

  it('recommends a program matching level, skills goal picks skill programs', () => {
    const beginner = recommendProgram({ ...DEFAULT_ANSWERS, level: 'principiante' });
    expect(beginner?.level.toLowerCase()).toBe('principiante');
    const advanced = recommendProgram({ ...DEFAULT_ANSWERS, goal: 'skills', level: 'avanzato' });
    expect(['avanzato', 'elite']).toContain(advanced?.level.toLowerCase());
  });
});
