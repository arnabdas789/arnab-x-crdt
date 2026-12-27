import test from 'node:test';
import assert from 'node:assert/strict';
import { VectorClock } from '../crdt/vectorClock.mjs';
import { LWWReplicaMap } from '../crdt/lwwMap.mjs';
import { RGASequence } from '../crdt/rgaSequence.mjs';

test('VectorClock detects causal ordering vs concurrent edits', () => {
  const a = new VectorClock(), b = new VectorClock();
  a.increment('A'); b.increment('B');
  assert.equal(a.compare(b), null);
  b.merge(a).increment('B');
  assert.equal(a.compare(b), -1);
});

test('LWWReplicaMap and RGASequence converge to identical Merkle roots across partitioned replicas', () => {
  const r1 = new LWWReplicaMap('r1'), r2 = new LWWReplicaMap('r2');
  r1.set('theme', 'obsidian', 100);
  r2.set('theme', 'cyber', 200);
  r2.set('mode', 'swarm', 150);
  r1.merge(r2); r2.merge(r1);
  assert.equal(r1.get('theme'), 'cyber');
  assert.equal(r1.merkleRoot(), r2.merkleRoot());

  const seqA = new RGASequence('A'), seqB = new RGASequence('B');
  const ops = [seqA.insertAt(0, 'H'), seqA.insertAt(1, 'I'), seqB.insertAt(0, '!')];
  for (const op of ops) { seqA.applyInsert(op); seqB.applyInsert(op); }
  assert.equal(seqA.value(), seqB.value());
});
