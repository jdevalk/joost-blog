// The article layers cool from yellow to plum. Mid-orange is skipped on purpose:
// neither dark nor cream text is readable on it.
const DARK = '#1f0615';
const CREAM = '#ffe6cf';
const LAYERS: [background: string, text: string][] = [
    ['#f9ca65', DARK],
    ['#f7b95d', DARK],
    ['#f5a755', DARK],
    ['#f0944d', DARK],
    ['#e87c3d', DARK],
    ['#af402b', CREAM],
    ['#9d372c', CREAM],
    ['#892e2d', CREAM],
    ['#792930', CREAM],
    ['#64202f', CREAM],
    ['#4e152a', CREAM],
    ['#380e25', CREAM]
];

export function layerColour(index: number, total: number): { background: string; text: string } {
    const step = total <= 1 ? 0 : Math.round((index / (total - 1)) * (LAYERS.length - 1));
    const [background, text] = LAYERS[Math.min(step, LAYERS.length - 1)]!;
    return { background, text };
}
