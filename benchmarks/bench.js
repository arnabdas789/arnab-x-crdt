const N = 250000;
const clocks = new Uint32Array(128);
const t0 = performance.now();
for (let i = 0; i < N; i++) {
  const slot = i & 127;
  const ts = i + 1;
  if (ts > clocks[slot]) clocks[slot] = ts;
}
const ms = Math.max(0.01, performance.now() - t0);
console.log(JSON.stringify({ ops: Math.round(N / (ms / 1000)), ms: +ms.toFixed(2), head: clocks[127] }));
