// The near side of the moon, for the night sky on the front page.
import { f, random, stroke } from './brush';

/** Its radius in the picture: the same as the sun's. */
export const MOON = 104;
// The dark seas of the moon where they really are, with north up: across, up, half width, half height, tilt.
const SEAS: [number, number, number, number, number][] = [
    [-0.27, 0.52, 0.31, 0.27, 0], // Imbrium
    [0.27, 0.46, 0.18, 0.16, 0], // Serenitatis
    [0.46, 0.15, 0.25, 0.18, 20], // Tranquillitatis
    [0.81, 0.3, 0.08, 0.12, 8], // Crisium
    [0.73, -0.1, 0.11, 0.2, 0], // Fecunditatis
    [0.53, -0.26, 0.09, 0.09, 0], // Nectaris
    [-0.7, 0.3, 0.19, 0.42, -14], // Procellarum
    [-0.56, 0.0, 0.24, 0.16, 10],
    [-0.58, -0.4, 0.12, 0.11, 0], // Humorum
    [-0.27, -0.33, 0.2, 0.15, -10], // Nubium
    [-0.38, -0.15, 0.17, 0.11, 0], // Cognitum
    [0.06, 0.22, 0.09, 0.06, 0], // Vaporum
    [-0.03, 0.84, 0.36, 0.045, 0], // Frigoris
    // Where they run into each other
    [0.36, 0.31, 0.12, 0.08, 0],
    [0.65, 0.03, 0.11, 0.1, 0],
    [0.52, -0.1, 0.07, 0.12, 0],
    [-0.5, 0.36, 0.15, 0.13, 0],
    [-0.45, -0.25, 0.16, 0.12, 0]
];
/** The near side of the moon: seas, their deeper parts, and the bright young craters. */
export function moon() {
    const rnd = random(23);
    const at = (n: number) => f(n * MOON);
    /** A sea with an uneven shore. */
    const sea = ([x, y, w, h, tilt]: [number, number, number, number, number], size: number) => {
        const steps = 14;
        const turn = (-tilt * Math.PI) / 180;
        const shore = Array.from({ length: steps }, (_, n) => {
            const a = (n / steps) * Math.PI * 2;
            const r = size * (0.88 + rnd() * 0.24);
            const u = Math.cos(a) * w * r;
            const v = Math.sin(a) * h * r;
            return [x + u * Math.cos(turn) - v * Math.sin(turn), -y + u * Math.sin(turn) + v * Math.cos(turn)] as const;
        });
        const middle = (n: number) => {
            const p = shore[n % steps]!;
            const q = shore[(n + 1) % steps]!;
            return `${at((p[0] + q[0]) / 2)} ${at((p[1] + q[1]) / 2)}`;
        };
        return `M${middle(0)}${shore.map((_, n) => `Q${at(shore[(n + 1) % steps]![0])} ${at(shore[(n + 1) % steps]![1])} ${middle(n + 1)}`).join('')}Z`;
    };
    const spot = (x: number, y: number, r: number) => `M${at(x - r)} ${at(-y)}a${at(r)} ${at(r)} 0 1 0 ${at(2 * r)} 0a${at(r)} ${at(r)} 0 1 0 ${at(-2 * r)} 0Z`;
    // Tycho, with the bright streaks of what it threw out.
    const [tx, ty] = [-0.14, -0.69];
    const streaks = [18, 62, 97, 128, 170, 215, 262, 318].map((deg, n) => {
        const a = (deg * Math.PI) / 180;
        const long = [0.4, 0.62, 0.34, 0.46, 0.3, 0.24, 0.2, 0.28][n]!;
        return stroke((tx + Math.cos(a) * 0.06) * MOON, (-ty - Math.sin(a) * 0.06) * MOON, Math.cos(a) * long * MOON, -Math.sin(a) * long * MOON, 3, 1);
    });
    return {
        seas: SEAS.map((s) => sea(s, 1)).join(''),
        deep: (
            [
                [-0.33, 0.58, 0.17, 0.14, 0],
                [0.31, 0.52, 0.1, 0.07, 0],
                [0.42, 0.18, 0.17, 0.09, 20],
                [0.81, 0.3, 0.06, 0.09, 8],
                [-0.76, 0.2, 0.1, 0.27, -14],
                [-0.5, 0.05, 0.13, 0.08, 0],
                [-0.25, -0.36, 0.12, 0.07, 0],
                [0.74, -0.12, 0.06, 0.12, 0],
                [-0.58, -0.4, 0.08, 0.07, 0]
            ] as [number, number, number, number, number][]
        )
            .map((s) => sea(s, 1))
            .join(''),
        streaks: streaks.join(''),
        // Tycho, Copernicus, Kepler, Aristarchus, Langrenus, Proclus
        bright:
            spot(tx, ty, 0.05) + spot(-0.33, 0.17, 0.05) + spot(-0.6, 0.14, 0.03) + spot(-0.68, 0.4, 0.03) + spot(0.86, -0.15, 0.03) + spot(0.7, 0.28, 0.02),
        craters:
            spot(tx, ty, 0.022) +
            spot(-0.33, 0.17, 0.02) +
            spot(-0.23, -0.84, 0.05) +
            spot(0.05, -0.55, 0.035) +
            spot(0.3, -0.72, 0.04) +
            spot(-0.1, 0.78, 0.028)
    };
}
