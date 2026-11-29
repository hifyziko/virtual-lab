'use strict';
const assert = require('assert');
const M = require('../versions/vyvoj/m_files/charge-forces/model.js');
function run(finite, move = true) {
  const charges = [M.makeCharge(1, [-1.35, 0, 0]), M.makeCharge(-1, [.45, .68, 0]), M.makeCharge(1, [1.38, -.63, 0])];
  const distances = charges.slice(1).map(c => Math.hypot(...c.current.p.map((x, i) => x - charges[0].current.p[i])));
  const samples = M.prepareMeasurement(charges);
  if (move) charges[0].target[1] = .5;
  for (let n = 1; n <= 600; n++) {
    const t = n * M.step;
    for (const charge of charges) M.advance(charge, t);
    M.sampleMeasurement(samples, charges, t, 0, finite);
  }
  return { samples, distances };
}
for (const finite of [true, false]) {
  assert(run(finite, false).samples.every(s => s.arrival === null), 'Stationary charges must not trigger detection');
  const { samples, distances } = run(finite);
  for (let i = 0; i < samples.length; i++) {
    assert.notEqual(samples[i].arrival, null, 'A real force change must be detected');
    if (finite) {
      assert(samples[i].arrival >= distances[i] - 1e-9, 'No signal before the light front');
      assert(samples[i].arrival < distances[i] + .04, 'Detection follows the light front within numerical tolerance');
    } else assert(samples[i].arrival <= .04, 'Instantaneous response has only numerical detection delay');
  }
  if (finite) assert(samples[0].arrival < samples[1].arrival, 'The nearer charge responds first');
}
console.log('PASS: charge-force measurements detect actual vector changes, no stationary false positive, finite propagation and instantaneous response.');
