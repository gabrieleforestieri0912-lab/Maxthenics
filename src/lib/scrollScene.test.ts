import { describe, expect, it } from 'vitest';
import { holdStep, Spring } from './scrollScene';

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
});
