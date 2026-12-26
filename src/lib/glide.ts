/** Insegue una meta partendo e arrivando piano: uno scatto della rotella diventa un movimento continuo. */
export class Glide {
  velocity = 0;
  constructor(public value: number, private pull = 5.2) {}
  step(goal: number, dt: number) {
    const gap = this.value - goal;
    const push = (this.velocity + this.pull * gap) * dt;
    const fade = Math.exp(-this.pull * dt);
    this.velocity = (this.velocity - this.pull * push) * fade;
    this.value = goal + (gap + push) * fade;
    if (Math.abs(this.value - goal) > 0.0004 || Math.abs(this.velocity) > 0.002) return true;
    this.value = goal;
    this.velocity = 0;
    return false;
  }
}

/** Il giro piu' corto per portare davanti la faccia `index` di una giostra ferma a `turn`. */
export function nearestTurn(turn: number, index: number, count: number) {
  return index + count * Math.round((turn - index) / count);
}
