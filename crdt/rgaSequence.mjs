export class RGASequence {
  constructor(replicaId) {
    this.replicaId = replicaId;
    this.counter = 0;
    this.nodes = [{ id: '0:HEAD', afterId: null, char: '', deleted: false }];
  }
  insertAt(visibleIndex, char) {
    let seen = -1, anchorId = '0:HEAD';
    for (const n of this.nodes) {
      if (n.id === '0:HEAD') continue;
      if (!n.deleted) seen++;
      if (seen === visibleIndex - 1) { anchorId = n.id; break; }
    }
    const op = { id: `${++this.counter}:${this.replicaId}`, afterId: anchorId, char, deleted: false };
    this.applyInsert(op);
    return op;
  }
  applyInsert(op) {
    if (this.nodes.some((n) => n.id === op.id)) return;
    let idx = this.nodes.findIndex((n) => n.id === op.afterId);
    idx = (idx === -1 ? 0 : idx) + 1;
    while (idx < this.nodes.length && this.nodes[idx].afterId === op.afterId && this.nodes[idx].id > op.id) idx++;
    this.nodes.splice(idx, 0, { ...op });
  }
  applyDelete(id) {
    const node = this.nodes.find((n) => n.id === id);
    if (node) node.deleted = true;
  }
  value() {
    return this.nodes.filter((n) => n.id !== '0:HEAD' && !n.deleted).map((n) => n.char).join('');
  }
}
