'use strict';
const PhasorModel = (() => {
  const tau = 2 * Math.PI;
  const radians = degrees => degrees * Math.PI / 180;
  const polar = (r, angle) => [r * Math.cos(angle), r * Math.sin(angle)];
  const size = ([x, y]) => Math.hypot(x, y);
  const arg = v => size(v) === 0 ? null : Math.atan2(v[1], v[0]);
  const scale = ([x, y], k) => [x * k, y * k];
  const add = ([x, y], [a, b]) => [x + a, y + b];
  const multiply = ([x, y], [a, b]) => [x * a - y * b, x * b + y * a];
  const rotate = (v, angle) => multiply(v, polar(1, angle));
  function operation(a, b, op) {
    if (op === '+') return add(a, b);
    if (op === '-') return add(a, scale(b, -1));
    if (op === '*') return multiply(a, b);
    const divisor = size(b);
    if (!divisor) return null;
    const [x, y] = scale(b, 1 / divisor);
    return scale(multiply(a, [x, -y]), 1 / divisor);
  }
  function signals(a, b, degrees) {
    const first = [a, 0];
    const second = polar(b, radians(degrees));
    const sum = a === b && Math.abs(degrees) === 180 ? [0, 0] : add(first, second);
    return [first, second, sum];
  }
  const sample = (v, t) => rotate(v, tau * t)[1];
  return {tau, radians, polar, size, arg, scale, add, rotate, operation, signals, sample};
})();
if (typeof module !== 'undefined') module.exports = PhasorModel;
