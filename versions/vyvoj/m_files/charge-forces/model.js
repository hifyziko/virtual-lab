(function (root) {
  'use strict';

  // Normalized units: c = 1 and 1/(4 pi epsilon0) = 1.
  const step = 1 / 120;
  const historyDuration = 16;
  const zero = [0, 0, 0];
  const magnitude = v => Math.hypot(v[0], v[1], v[2]);
  const scale = (v, k) => [v[0]*k, v[1]*k, v[2]*k];
  const add = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
  const subtract = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const dot = (a, b) => 0 + a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const limit = (v, max) => scale(v, Math.min(1, max / (magnitude(v) || 1)));
  const distance = (a, b) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);

  function makeCharge(q, p) {
    const initial = { t: 0, p, v: zero, a: zero };
    return { q, target: p.slice(), current: initial, history: [initial], hasMoved: false };
  }

  function advance(charge, t) {
    const { p, v } = charge.current;
    const desired = limit(scale(subtract(charge.target, p), 4), .42);
    const dv = limit(subtract(desired, v), 3 * step);
    const nextV = add(v, dv);
    const nextP = add(p, scale(add(v, scale(dv, .5)), step));
    const next = { t, p: nextP, v: nextV, a: scale(dv, 1 / step) };
    charge.current = next;
    charge.hasMoved ||= dv.some(value => value !== 0);
    charge.history.push(next);
    // Keep the light-crossing history even at the widest zoom.
    if (charge.history.length > Math.ceil(historyDuration / step) + 64) charge.history.splice(0, 64);
  }

  function retarded(point, t, charge) {
    const { history } = charge;
    let lo = 0, hi = history.length - 1;
    const arrival = sample => sample.t + distance(point, sample.p);
    if (t <= arrival(history[lo]) || hi === 0) return history[lo];
    if (t >= arrival(history[hi])) return history[hi];
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (arrival(history[mid]) <= t) lo = mid;
      else hi = mid;
    }
    const earlier = history[lo], later = history[hi];
    const a = later.a;
    // Position and velocity follow the same constant-acceleration segment.
    const coordinate = (i, dt) => earlier.p[i] + dt * (earlier.v[i] + .5 * dt * a[i]);
    const position = dt => [coordinate(0, dt), coordinate(1, dt), coordinate(2, dt)];
    // Arrival time is monotonic. Interpolate in the bracket, then refine
    // against the actual curved trajectory within the short integration step.
    const start = arrival(earlier), end = arrival(later);
    const span = later.t - earlier.t;
    let dt = span * (t - start) / (end - start);
    const error = earlier.t + dt + distance(point, position(dt)) - t;
    dt = Math.max(0, Math.min(span, dt - error * span / (end - start)));
    return { t: earlier.t + dt, p: position(dt), v: add(earlier.v, scale(a, dt)), a };
  }

  function field(point, t, charges, finite, exclude = null) {
    let electric = zero, magnetic = zero, radiation = zero;
    let radiationMagnetic = zero, positive = 0, negative = 0, potential = 0;
    for (const charge of charges) {
      if (charge === exclude) continue;
      const moving = finite && charge.hasMoved;
      const state = moving ? retarded(point, t, charge) : charge.current;
      const displacement = subtract(point, state.p);
      const r = magnitude(displacement);
      const n = r ? scale(displacement, 1 / r) : zero;
      // Lorenz gauge, c = 1. Cap only the rendered potential inside the source.
      const kappa = moving ? 1 - dot(n, state.v) : 1;
      potential += charge.q / (Math.max(.06, r) * kappa);
      if (r < .06) continue;
      if (!moving) {
        const strength = charge.q / (r*r);
        electric = add(electric, scale(n, strength));
        if (strength < 0) negative -= strength;
        else positive += strength;
        continue;
      }
      const { v, a } = state;
      const denominator = kappa ** 3;
      const direction = subtract(n, v);
      const near = scale(direction, charge.q * (1 - dot(v, v)) / (denominator*r*r));
      const far = scale(cross(n, cross(direction, a)), charge.q / (denominator*r));
      const total = add(near, far);
      electric = add(electric, total);
      if (charge.q < 0) negative += magnitude(total);
      else positive += magnitude(total);
      magnetic = add(magnetic, cross(n, total));
      radiation = add(radiation, far);
      radiationMagnetic = add(radiationMagnetic, cross(n, far));
    }
    return { electric, magnetic, radiation, radiationMagnetic, potential, negativeShare: negative / (positive + negative || 1) };
  }

  function force(charge, t, charges, finite) {
    const { electric, magnetic } = field(charge.current.p, t, charges, finite, charge);
    return scale(add(electric, cross(charge.current.v, magnetic)), charge.q);
  }

  // Detect a change in the full force vector relative to the starting state.
  function prepareMeasurement(charges) {
    return charges.slice(1).map(charge => ({
      baseline: force(charge, 0, charges, false),
      threshold: Math.max(1e-12, magnitude(force(charge, 0, [charges[0], charge], false)) * 1e-5),
      arrival: null
    }));
  }

  function sampleMeasurement(samples, charges, t, start, finite) {
    if (start === null) return;
    samples.forEach((sample, index) => {
      if (sample.arrival !== null) return;
      const delta = subtract(force(charges[index + 1], t, charges, finite), sample.baseline);
      if (magnitude(delta) >= sample.threshold) sample.arrival = t - start;
    });
  }

  function poynting(sample, radiationOnly) {
    return radiationOnly ? cross(sample.radiation, sample.radiationMagnetic) : cross(sample.electric, sample.magnetic);
  }

  const api = { step, historyDuration, makeCharge, advance, field, force, poynting, magnitude, prepareMeasurement, sampleMeasurement };
  if (typeof module === 'object') module.exports = api;
  else root.ChargeForces = api;
})(globalThis);
