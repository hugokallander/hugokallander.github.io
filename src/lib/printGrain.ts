// Independent triangular noise in units of ink coverage.
export function printGrain() {
  let seed = 907;
  const random = () => (seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296;
  return () => (random()+random()-1)*92;
}
