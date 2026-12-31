// Shared by the painted hills and the painted moon.

/** One decimal is plenty for a drawing. */
export const f = (n: number) => String(Math.round(n * 10) / 10);

/** Same numbers on every build, so the drawing never changes by itself. */
export function random(seed: number) {
    return () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** One stroke of the brush: thick in the middle, thin at both ends. */
export function stroke(x: number, y: number, dx: number, dy: number, w: number, bend: number): string {
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l;
    const ny = dx / l;
    const mx = x + dx * 0.4 + nx * bend;
    const my = y + dy * 0.4 + ny * bend;
    return `M${f(x)} ${f(y)}Q${f(mx + nx * w)} ${f(my + ny * w)} ${f(x + dx)} ${f(y + dy)}Q${f(mx - nx * w)} ${f(my - ny * w)} ${f(x)} ${f(y)}`;
}

/** Numbers for a path, without the spaces it can do without. A minus sign needs none in front. */
export const pack = (numbers: number[]) =>
    numbers
        .map(f)
        .map((n, i) => (i && !n.startsWith('-') ? ` ${n}` : n))
        .join('');
