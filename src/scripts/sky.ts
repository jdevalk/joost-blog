// Keeps the sky in step with the reader's clock, and handles the sky picker.
// The inline script in BaseHead.astro defines window.sky and sets the first sky
// before paint.

type Time = 'morning' | 'midday' | 'evening' | 'night';
type Plausible = (event: string, options?: { props?: Record<string, string> }) => void;

declare global {
    interface Window {
        sky: { hour: () => Time; auto: () => Time; set: (time: Time) => void };
        plausible?: Plausible;
    }
}

const KEY = 'sky';
const ORDER: Time[] = ['morning', 'midday', 'evening', 'night'];
const GREETING: Record<Time, string> = {
    morning: 'Buongiorno!',
    midday: 'Buon pomeriggio!',
    evening: 'Buonasera!',
    night: 'Buonanotte!'
};

const root = document.documentElement;
const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-sky-pick]')];
const greeting = document.querySelector('[data-greeting]');
const orb = document.querySelector('[data-orb]');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const dark = matchMedia('(prefers-color-scheme: dark)');

let pick: Time | '' = '';
let busy = false;
try {
    const saved = localStorage.getItem(KEY) as Time | null;
    if (saved && ORDER.includes(saved)) pick = saved;
} catch {
    /* storage blocked: follow the clock */
}

const press = () => buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.skyPick === pick)));

function paint() {
    const time = pick || window.sky.auto();
    window.sky.set(time);
    if (greeting) greeting.textContent = GREETING[pick || window.sky.hour()];
    if (orb) orb.textContent = time === 'night' ? 'moon' : 'sun';
    press();
    // The front page moves its sun or moon along with the clock.
    document.dispatchEvent(new Event('sky:painted'));
}

function go(next: Time | '') {
    if (busy) return;
    pick = next;
    try {
        if (next) localStorage.setItem(KEY, next);
        else localStorage.removeItem(KEY);
    } catch {
        /* the sky still changes for this page */
    }
    // The sun that sinks is the one in view: the landscape's, or the one in the bar.
    const sun = [...document.querySelectorAll(':is(.gl-sky, .gl-bar) .gl-sun')].find((el) => {
        const place = el.parentElement!.getBoundingClientRect();
        return place.bottom > 40 && getComputedStyle(el).visibility !== 'hidden';
    });
    if (!sun || calm.matches || (next || window.sky.auto()) === root.dataset.time) {
        paint();
        return;
    }
    // The sun sinks behind the ridge, the sky changes, and it comes up again.
    busy = true;
    press();
    sun.classList.remove('up');
    sun.classList.add('down');
    setTimeout(() => {
        paint();
        sun.classList.add('up');
        sun.classList.remove('down');
        busy = false;
    }, 520);
}

function choose(next: Time | '') {
    go(next);
    window.plausible?.('Sky switch', { props: { sky: next || 'clock' } });
}

function followClock() {
    if (pick || busy) return;
    if (window.sky.auto() !== root.dataset.time) go('');
    else paint();
}

buttons.forEach((b) => b.addEventListener('click', () => choose((b.dataset.skyPick ?? '') as Time | '')));
const nextSky = () => choose(ORDER[(ORDER.indexOf(root.dataset.time as Time) + 1) % ORDER.length]!);
document.addEventListener('sky:next', nextSky);

// Every sun changes the sky. The one on the market share report handles its own taps, because it can also be dragged.
document.querySelectorAll('.sp-root .sp-hero, .lucca .gl-sun, .gl-bar .gl-sun, [data-sun]').forEach((place) => {
    const tap = document.createElement('button');
    tap.type = 'button';
    tap.className = 'gl-sun-tap';
    tap.setAttribute('aria-label', 'Change the sky');
    tap.addEventListener('click', nextSky);
    place.append(tap);
});
dark.addEventListener('change', followClock);
setInterval(followClock, 30_000);
paint();

export {};
