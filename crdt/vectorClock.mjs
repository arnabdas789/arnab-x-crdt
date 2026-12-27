export class VectorClock {
  constructor(clock = {}) {
    this.clock = { ...clock };
  }
  increment(nodeId) {
    this.clock[nodeId] = (this.clock[nodeId] || 0) + 1;
    return this.clone();
  }
  merge(other) {
    const keys = new Set([...Object.keys(this.clock), ...Object.keys(other.clock)]);
    for (const k of keys) this.clock[k] = Math.max(this.clock[k] || 0, other.clock[k] || 0);
    return this;
  }
  compare(other) {
    const keys = new Set([...Object.keys(this.clock), ...Object.keys(other.clock)]);
    let less = false, greater = false;
    for (const k of keys) {
      const a = this.clock[k] || 0, b = other.clock[k] || 0;
      if (a < b) less = true;
      if (a > b) greater = true;
    }
    if (less && !greater) return -1;
    if (greater && !less) return 1;
    if (!less && !greater) return 0;
    return null;
  }
  clone() { return new VectorClock(this.clock); }
}
