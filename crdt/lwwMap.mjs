import crypto from 'node:crypto';
import { VectorClock } from './vectorClock.mjs';

export class LWWReplicaMap {
  constructor(replicaId) {
    this.replicaId = replicaId;
    this.vclock = new VectorClock();
    this.entries = new Map();
  }
  set(key, value, ts = Date.now()) {
    this.vclock.increment(this.replicaId);
    const prev = this.entries.get(key);
    const nextTs = prev ? Math.max(ts, prev.ts + 1) : ts;
    this.entries.set(key, { value, ts: nextTs, actor: this.replicaId, deleted: false });
  }
  delete(key, ts = Date.now()) {
    this.vclock.increment(this.replicaId);
    const prev = this.entries.get(key);
    const nextTs = prev ? Math.max(ts, prev.ts + 1) : ts;
    this.entries.set(key, { value: null, ts: nextTs, actor: this.replicaId, deleted: true });
  }
  get(key) {
    const rec = this.entries.get(key);
    return rec && !rec.deleted ? rec.value : undefined;
  }
  merge(remote) {
    this.vclock.merge(remote.vclock);
    for (const [k, rRec] of remote.entries.entries()) {
      const lRec = this.entries.get(k);
      if (!lRec || rRec.ts > lRec.ts || (rRec.ts === lRec.ts && rRec.actor > lRec.actor)) {
        this.entries.set(k, { ...rRec });
      }
    }
  }
  merkleRoot() {
    const sorted = [...this.entries.entries()].sort(([a], [b]) => a.localeCompare(b));
    return crypto.createHash('sha256').update(JSON.stringify(sorted)).digest('hex');
  }
}
