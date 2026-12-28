// The Monte Pisano behind Lucca, painted. The outlines are worked out from real heights, and
// drawn about three times as tall as they are. The cypresses are made up.
import hillData from '../data/lucca-hills.json';
import { f, pack, random, stroke } from './brush';

export const WIDTH = 1440;
export const HEIGHT = 440;
// The hills run on below the picture, until the page covers them.
const BELOW = 160;
const TOP = 4.2;
const PER_DEGREE = 62;
const COUNT = hillData.layers[0]!.length;

type Line = number[];
function at(line: Line, x: number): number {
    const p = Math.max(0, Math.min(COUNT - 1.001, (x / WIDTH) * (COUNT - 1)));
    const i = Math.floor(p);
    return line[i]! + (line[i + 1]! - line[i]!) * (p - i);
}
const slope = (line: Line, x: number) => (at(line, x + 9) - at(line, x - 9)) / 18;

/** Takes the small jitter out of an outline, but keeps its peaks. */
function smooth(line: Line, times: number): Line {
    let out = line;
    for (let n = 0; n < times; n++) out = out.map((y, i) => (out[Math.max(0, i - 1)]! + 2 * y + out[Math.min(COUNT - 1, i + 1)]!) / 4);
    return out;
}
/** The same outline as one flowing curve instead of short straight pieces. */
function outline(line: Line): string {
    const round = (n: number) => Math.round(n * 10) / 10;
    const p = line.map((y, i) => [(i / (COUNT - 1)) * WIDTH, Math.min(y, HEIGHT + BELOW)] as const);
    let [x, y] = [round(p[0]![0]), round(p[0]![1])];
    let d = `M-20 ${HEIGHT + BELOW}V${y}H${x}`;
    // Each piece counts from the end of the one before, which keeps the numbers short.
    for (let i = 1; i < p.length - 1; i++) {
        const [cx, cy] = p[i]!;
        const ex = round((cx + p[i + 1]![0]) / 2);
        const ey = round((cy + p[i + 1]![1]) / 2);
        d += `q${pack([cx - x, cy - y, ex - x, ey - y])}`;
        [x, y] = [ex, ey];
    }
    return `${d}L${WIDTH} ${f(p[COUNT - 1]![1])}H${WIDTH + 20}V${HEIGHT + BELOW}Z`;
}

/** Far to near. The first is the coast, the last the slope below the viewer. */
const layers = hillData.layers.map((heights, k) =>
    smooth(
        heights.map((up) => (TOP - up) * PER_DEGREE),
        k > 3 ? 6 : 2
    )
);

/** One long stroke that follows a shape, thin at both ends. */
function contour(y: (x: number) => number, from: number, to: number, w: number): string {
    const steps = 24;
    const top: string[] = [];
    const under: string[] = [];
    for (let n = 0; n <= steps; n++) {
        const x = from + ((to - from) * n) / steps;
        const half = Math.sin((n / steps) * Math.PI) * w;
        top.push(`${f(x)} ${f(y(x) - half)}`);
        under.unshift(`${f(x)} ${f(y(x) + half)}`);
    }
    return `M${top.join('L')}L${under.join('L')}Z`;
}

/** Strokes of one colour, sorted by brush width. */
type Paint = { d: string; tone: number; width: number };
const TONES = 5;
/** Start, bend and end of one stroke. Bend and end count from the start. */
type Dab = [number, number, number, number, number, number];
/** All strokes in one path, each counted from the end of the one before. */
function join(dabs: Dab[]): string {
    let [x, y] = [0, 0];
    return dabs
        .map(([sx, sy, bx, by, dx, dy]) => {
            const d = `m${pack([sx - x, sy - y])}q${pack([bx, by, dx, dy])}`;
            [x, y] = [sx + dx, sy + dy];
            return d;
        })
        .join('');
}

/**
 * Opaque paint. Every hill gets broad strokes that run down its slopes: light where it turns to the
 * light, dark where it turns away. Flat land is painted sideways, the nearest hill along its shape.
 */
export function hills() {
    const rnd = random(11);
    return layers.map((line, k) => {
        const near = k / (layers.length - 1);
        const front = layers.slice(k + 1);
        const broad = smooth(line, 5);
        const brush = 13 + near * 13;
        const body = Array.from({ length: TONES }, (): Dab[] => []);
        const hairs = Array.from({ length: TONES }, (): Dab[] => []);
        const across = brush * 1.15;
        for (let row = 0; row < 16; row++)
            for (let x = -20 + (row % 2) * across * 0.5; x < WIDTH + 20; x += across) {
                const down = 4 + row * brush * 1.5 + rnd() * 6;
                const px = x + (rnd() - 0.5) * 6;
                const y = at(line, px) + down;
                if (y > HEIGHT + 120 || front.some((n) => at(n, px) < y - brush)) continue;
                // A ridge keeps its light and shadow some way down, drifting along with the slope.
                const s = slope(broad, px - (slope(broad, px) > 0 ? 1 : -1) * row * brush * 0.35);
                const flat = Math.abs(s) < 0.1 || k === 5 || (k === 4 && px > 420 && px < 940);
                const light = 0.42 + s * (k === 5 ? 0.5 : 1.15) - (down / (150 + near * 160)) * 0.28 + (rnd() - 0.5) * 0.2;
                const tone = Math.max(0, Math.min(TONES - 1, Math.floor(light * TONES)));
                const long = brush * (flat ? 4.6 : 2.7) * (0.8 + rnd() * 0.4);
                const lean = flat ? 0 : Math.max(-1, Math.min(1, s * 1.6 + Math.sign(s) * 0.25));
                const l = Math.hypot(lean, 1);
                const dx = flat ? long : (lean / l) * long;
                const dy = flat ? at(broad, px + long) - at(broad, px) : long / l;
                const bow = (rnd() - 0.5) * brush * 0.5;
                const dab = (ox: number, oy: number): Dab => [px + ox, y + oy, dx / 2 + bow, dy / 2, dx, dy].map((n) => Math.round(n)) as Dab;
                body[tone]!.push(dab(0, 0));
                // A few hairs of the brush carry a little of the next colour.
                if (rnd() > 0.45) {
                    const side = (rnd() - 0.5) * brush * 0.7;
                    hairs[Math.min(TONES - 1, tone + 1)]!.push(flat ? dab(brush * 0.4, side) : dab(side, brush * 0.3));
                }
            }
        const paint: Paint[] = [];
        body.forEach((dabs, tone) => dabs.length && paint.push({ d: join(dabs), tone, width: Math.round(brush) }));
        hairs.forEach((dabs, tone) => dabs.length && paint.push({ d: join(dabs), tone, width: Math.round(brush * 0.14) }));
        return { shape: outline(line), paint };
    });
}

/** The glow: solid rings from the outside in, each with a few loose strokes over its edge. */
export function glow() {
    const rnd = random(5);
    const rings: string[] = [];
    for (let r = 430; r > 110; r -= 40) {
        let d = `M${-r} 0a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`;
        const count = Math.round(r / 38);
        for (let n = 0; n < count; n++) {
            const a = ((n + rnd() * 0.7) / count) * Math.PI * 2;
            const span = (110 + rnd() * 130) / r;
            const q = r + 1 + rnd() * 9;
            const w = 9 + rnd() * 9;
            const p = (angle: number, radius: number) => `${Math.round(Math.cos(angle) * radius)} ${Math.round(Math.sin(angle) * radius)}`;
            const swell = q / Math.cos(span / 2);
            d += `M${p(a, q)}Q${p(a + span / 2, swell + w)} ${p(a + span, q)}Q${p(a + span / 2, swell - w)} ${p(a, q)}Z`;
        }
        rings.push(d);
    }
    return rings;
}

/** Clouds: wide, quiet strokes across the sky, thin at both ends. */
export function clouds() {
    const rnd = random(17);
    const tones = ['', ''];
    for (let y = 30; y < 900; y += 58) {
        const x = -200 + rnd() * (WIDTH - 200);
        for (const [from, tone] of [
            [x, 0],
            [((x + 900 + rnd() * 300) % (WIDTH + 200)) - 200, 1]
        ] as const)
            tones[tone] += stroke(from, y + rnd() * 30, 420 + rnd() * 460, (rnd() - 0.5) * 26, 16 + rnd() * 18, (rnd() - 0.5) * 30);
    }
    return tones;
}

export const SHORE = 170;
// Low on the left, where "Read on" stands, and high on the right.
const ease = (t: number) => {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
};
const shoreLine = (x: number) => 152 - 118 * ease(x / 1130) + 30 * ease((x - 1130) / 560);

/** The nearest slope of all: the page itself, rising in front of the hills. */
export function shoreLand() {
    const y = shoreLine;
    const points = Array.from({ length: 61 }, (_, i) => `${f((i / 60) * WIDTH)} ${f(y((i / 60) * WIDTH))}`).join('L');
    return `M-20 ${SHORE + 2}V${f(y(0))}L${points}H${WIDTH + 20}V${SHORE + 2}Z`;
}

/** Broad strokes on the page's own slope, barely darker than the page. */
export function shoreStrokes() {
    const y = shoreLine;
    return [
        contour((x) => y(x) + 17, 300, 1130, 5) + contour((x) => y(x) + 52, 760, 1420, 6),
        contour((x) => y(x) + 33, 620, 1460, 6) + contour((x) => y(x) + 76, 960, 1340, 5)
    ];
}

/** Cypresses on the nearest slopes. */
export function cypresses() {
    const rnd = random(21);
    const spots = [238, 262, 1070, 1088, 1106, 1306];
    const ground = layers[0]!.map((_, i) => Math.min(...layers.slice(4).map((l) => l[i]!)));
    return spots.map((x) => {
        const h = 40 + rnd() * 14;
        const w = h * (0.13 + rnd() * 0.04);
        const y = at(ground, x) + 5;
        return `M${f(x)} ${f(y - h)}C${f(x + w * 0.7)} ${f(y - h * 0.72)} ${f(x + w * 1.25)} ${f(y - h * 0.2)} ${f(x + w * 0.45)} ${f(y)}H${f(x - w * 0.45)}C${f(x - w * 1.25)} ${f(y - h * 0.2)} ${f(x - w * 0.7)} ${f(y - h * 0.72)} ${f(x)} ${f(y - h)}Z`;
    });
}
