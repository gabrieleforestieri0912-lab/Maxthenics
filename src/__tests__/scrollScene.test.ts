import { describe, expect, it } from 'vitest';
import { flight, RIG_PATH } from '@/lib/rigScene';
import { Glide, nearestTurn } from '../lib/glide';
import { Spring } from '@/lib/scrollScene';

describe('scrollScene', () => {
  it('la giostra sceglie il giro piu corto', () => {
    expect(nearestTurn(2, 3, 4)).toBe(3);
    expect(nearestTurn(3, 0, 4)).toBe(4);
    expect(nearestTurn(-1, 3, 4)).toBe(-1);
    expect(nearestTurn(6, 1, 4)).toBe(5);
  });

  it('uno scatto della rotella diventa un movimento senza strappi', () => {
    const glide = new Glide(0);
    let [speed, peak, frames] = [0, 0, 0];
    while (glide.step(0.1, 1 / 60)) {
      // Nessun salto di velocita' fra un fotogramma e l'altro, e la meta non viene superata
      expect(Math.abs(glide.velocity - speed)).toBeLessThan(0.06);
      expect(glide.value).toBeLessThanOrEqual(0.1);
      speed = glide.velocity;
      peak = Math.max(peak, speed);
      expect(++frames).toBeLessThan(200);
    }
    expect(glide.value).toBe(0.1);
    expect(peak).toBeLessThan(0.25);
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
      if (a[0] > -0.2 && a[0] < 19.4) expect(Math.abs(a[2]) < 1.1 && a[1] < 2.2, `tappa ${t}`).toBe(true);
    }
  });
});
