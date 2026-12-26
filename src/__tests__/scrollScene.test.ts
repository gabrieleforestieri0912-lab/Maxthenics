import { describe, expect, it } from 'vitest';
import { flight, RIG_PATH } from '@/lib/rigScene';
import { holdStep, Spring } from '@/lib/scrollScene';

describe('scrollScene', () => {
  it('si ferma su ogni tappa e passa alla successiva', () => {
    expect(holdStep(-1, 5)).toBe(0);
    expect(holdStep(2.1, 5)).toBe(2);
    expect(holdStep(2.5, 5)).toBeCloseTo(2.5);
    expect(holdStep(2.9, 5)).toBe(3);
    expect(holdStep(9, 5)).toBe(5);
  });

  it('gli anelli dondolano e poi si fermano', () => {
    const spring = new Spring(16, 1.1, 0.9);
    for (let i = 0; i < 10; i++) spring.step(-7, 1 / 60);
    expect(Math.abs(spring.value)).toBeGreaterThan(0.05);
    let moving = true;
    for (let i = 0; i < 1500 && moving; i++) moving = spring.step(0, 1 / 60);
    expect(moving).toBe(false);
  });

  it('la camera attraversa la struttura senza mai fermarsi', () => {
    for (const [t, from, to] of RIG_PATH) {
      flight(t, 1).forEach((v, k) => expect(v).toBeCloseTo(from[k]));
      flight(t, 2).forEach((v, k) => expect(v).toBeCloseTo(to[k]));
    }
    const last = RIG_PATH[RIG_PATH.length - 1][0];
    for (let t = 0; t < last - 0.02; t += 0.02) {
      const [a, b] = [flight(t, 1), flight(t + 0.02, 1)];
      expect(Math.hypot(...a.map((v, k) => b[k] - v)) / 0.02, `tappa ${t}`).toBeGreaterThan(1);
      // Dentro il telaio resta fra i montanti e sotto le travi
      if (a[0] > -0.2 && a[0] < 19.4) expect(Math.abs(a[2]) < 1.1 && a[1] < 2.1, `tappa ${t}`).toBe(true);
    }
  });
});
