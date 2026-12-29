import { describe, it, expect } from 'vitest';
import {
  getAllPrograms,
  getProgramById,
  getProgramCategory,
  homeMetadata,
  resolveCatchAllRoute,
} from '@/lib/seo';
import robots from '@/app/robots';

describe('seo helpers', () => {
  it('getAllPrograms returns the 16 catalog programs', () => {
    expect(getAllPrograms()).toHaveLength(16);
  });

  it('getProgramById resolves static and skills programs', () => {
    expect(getProgramById(101)?.id).toBe(101);
    expect(getProgramById('406')?.id).toBe(406);
    expect(getProgramById(999)).toBeUndefined();
  });

  it('getProgramCategory maps every program', () => {
    expect(getProgramCategory(101)).toBe('workout');
    expect(getProgramCategory(202)).toBe('frontLever');
    expect(getProgramCategory(303)).toBe('planche');
    expect(getProgramCategory(401)).toBe('skills');
    expect(getProgramCategory(999)).toBeUndefined();
  });

  it('resolves program detail routes with metadata', () => {
    const route = resolveCatchAllRoute(['program', '201']);
    expect(route.metadata.title).toBe('Tuck front lever: programma di 8 settimane');
  });

  it('publishes the catalogue price of paid programs', () => {
    expect(JSON.stringify(resolveCatchAllRoute(['program', '303']))).toMatch(/"price":39.*InStock/);
  });

  it('every indexable page has its own title and description, short enough for the results page', () => {
    const slugs = [['programs'], ['guide'], ['calisthenics-room'], ...getAllPrograms().map((p) => ['program', String(p.id)])];
    const metas = [homeMetadata(), ...slugs.map((slug) => resolveCatchAllRoute(slug).metadata)];
    const titles = metas.map((m) => (typeof m.title === 'string' ? `${m.title} | Maxthenics` : (m.title as { absolute: string }).absolute));
    expect(new Set(titles).size).toBe(metas.length);
    expect(new Set(metas.map((m) => m.description)).size).toBe(metas.length);
    for (const title of titles) expect(title.length, title).toBeLessThanOrEqual(60);
    for (const m of metas) expect(m.description!.length, m.description!).toBeLessThanOrEqual(170);
  });

  it('lets crawlers load scripts, styles and images', () => {
    expect(JSON.stringify(robots())).not.toContain('_next');
  });

  it('unknown program ids fall back to noindex (soft 404)', () => {
    const route = resolveCatchAllRoute(['program', '999']);
    expect(route.metadata.robots).toMatchObject({ index: false });
  });
});
