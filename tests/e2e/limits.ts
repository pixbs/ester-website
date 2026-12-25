// Medians of five first visits to the neutral content, from 120 visits per page on three GitHub runners at a1befd7; times hold only in ci, as a shared computer swings fivefold.
const runner = (limit: number) => (process.env.CI ? limit : Infinity)

export const limits = {
  '/': {
    paint: runner(1_900), // medians 1504 to 1568 ms
    blocking: runner(500), // medians 42 to 169 ms, fourfold between runners
    shift: 0.01, // 0.0001 everywhere
    script: 169_000, // 167 488 bytes transferred
    unpacked: 516_000, // 511 294 bytes of script once unpacked
    pictures: 2_500, // 2 267 bytes
    total: 250_000, // 247 435 bytes before the first scroll
  },
  '/every-block': {
    paint: runner(2_000), // medians 1540 to 1636 ms
    blocking: runner(1_000), // medians 88 to 362 ms, fourfold between runners
    shift: 0.01, // 0.0002 everywhere
    script: 169_000, // 167 488 bytes transferred
    unpacked: 516_000, // 511 294 bytes of script once unpacked
    pictures: 6_100, // 5 666 bytes, the sky of the first screen and the strips among them
    total: 260_000, // 257 265 bytes before the first scroll
  },
}
