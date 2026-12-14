export const phase = (p: number, a = 0, b = 1) => Math.max(0, Math.min(1, (p - a) / (b - a)))
export const cubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3)
export const smooth = (t: number) => t * t * (3 - 2 * t)
export const back = (t: number) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2
export const expo = (t: number) => (t === 1 ? 1 : 1 - 2 ** (-10 * t))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const bezier = (a: number, b: number, c: number, t: number) => mix(mix(a, b, t), mix(b, c, t), t)
