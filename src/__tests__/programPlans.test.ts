import { describe, expect, it } from 'vitest';
import { getProgramPlan } from '@/data/programPlans';
import { getLessonBodies } from '@/data/programLessons';
import { getCurriculum, PROGRAM_WEEKS, sessionsPerWeek } from '@/data/curriculum';
import { exerciseDatabase } from '@/data/exercises';

const ids = Object.keys(PROGRAM_WEEKS).map(Number);
const known = new Set(exerciseDatabase.map((e) => e.id));

describe('program plans', () => {
  it('has unique exercise ids in the database', () => {
    expect(known.size).toBe(exerciseDatabase.length);
  });

  it.each(ids)('program %i is complete and consistent', (id) => {
    const plan = getProgramPlan(id, 'it')!;
    expect(plan.weeks).toHaveLength(PROGRAM_WEEKS[id]);
    for (const week of plan.weeks) {
      expect(week.days).toHaveLength(sessionsPerWeek(id));
      const signatures = week.days.map((d) => d.exercises.map((e) => e.exerciseId).sort().join());
      expect(new Set(signatures).size).toBe(week.days.length);
      for (const day of week.days) {
        const list = day.exercises.map((e) => e.exerciseId);
        expect(list.length).toBeGreaterThanOrEqual(5);
        expect(new Set(list).size, `${id} s${week.week} g${day.day}: ${list}`).toBe(list.length);
        for (const e of day.exercises) {
          expect(known.has(e.exerciseId), e.exerciseId).toBe(true);
          expect(e.sets).toBeGreaterThan(0);
          expect(e.sets).toBeLessThanOrEqual(5);
          expect(e.notes).toBeTruthy();
        }
      }
    }
    if (id !== 102) expect(plan.weeks.at(-1)!.theme).toBe('Scarico e test');
  });

  it('halves the sets in deload weeks and grows inside a block', () => {
    const [w1, w2, w3, deload] = getProgramPlan(201, 'it')!.weeks.map((w) => w.days[0].exercises[0]);
    expect([w1.reps, w2.reps, w3.reps]).toEqual(['8"', '9"', '10"']);
    expect(deload).toMatchObject({ exerciseId: w3.exerciseId, sets: 3, reps: '8"' });
  });

  it('gives hypertrophy 40+ exercises and mobility 12 different flows', () => {
    const all = getProgramPlan(406, 'it')!.weeks.flatMap((w) => w.days.flatMap((d) => d.exercises.map((e) => e.exerciseId)));
    expect(new Set(all).size).toBeGreaterThanOrEqual(40);
    const flows = getProgramPlan(405, 'it')!.weeks.flatMap((w) => w.days.map((d) => d.exercises.map((e) => e.exerciseId).join()));
    expect(new Set(flows).size).toBe(12);
  });

  it.each(ids)('program %i has a body for every lesson and shows exercises it really uses', (id) => {
    const used = new Set(getProgramPlan(id, 'it')!.weeks.flatMap((w) => w.days.flatMap((d) => d.exercises.map((e) => e.exerciseId))));
    for (const locale of ['it', 'en'] as const) {
      const bodies = getLessonBodies(id, locale);
      for (const lesson of getCurriculum(id).sections.flatMap((s) => s.lessons)) {
        if (lesson.exerciseId) expect(used.has(lesson.exerciseId), lesson.exerciseId).toBe(true);
        else expect(bodies[lesson.id]?.every(Boolean), lesson.id).toBe(true);
      }
    }
  });
});
