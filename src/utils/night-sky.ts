// The night sky on the landscape is a real one: a summer evening in Tuscany,
// 21 July at 23:00, looking south over Lucca. Scorpius stands just right of the
// middle with red Antares, the Teapot of Sagittarius is on its left.

const LATITUDE = 43.9;
/** Local sidereal time at that moment, in hours. */
const SIDEREAL = 17.66;
/** The compass direction in the middle of the picture. */
const FACING = 185;
const LOOKING_UP = 20;

/** Name, right ascension (hours), declination (degrees), magnitude, colour (r red, b blue). */
const CATALOGUE: [string, number, number, number, ('r' | 'b')?][] = [
    // Scorpius
    ['Antares', 16.49, -26.43, 1.0, 'r'],
    ['Shaula', 17.56, -37.1, 1.6, 'b'],
    ['Sargas', 17.62, -43.0, 1.9],
    ['Dschubba', 16.01, -22.62, 2.3, 'b'],
    ['Larawag', 16.84, -34.29, 2.3, 'r'],
    ['Kappa Sco', 17.71, -39.03, 2.4, 'b'],
    ['Acrab', 16.09, -19.81, 2.6, 'b'],
    ['Lesath', 17.51, -37.3, 2.7, 'b'],
    ['Tau Sco', 16.6, -28.22, 2.8, 'b'],
    ['Pi Sco', 15.98, -26.11, 2.9, 'b'],
    ['Sigma Sco', 16.35, -25.59, 2.9, 'b'],
    ['Iota Sco', 17.79, -40.13, 3.0],
    ['Mu Sco', 16.86, -38.05, 3.0, 'b'],
    ['G Sco', 17.83, -37.04, 3.2, 'r'],
    ['Eta Sco', 17.2, -43.24, 3.3],
    ['Rho Sco', 15.95, -29.21, 3.9, 'b'],
    ['Nu Sco', 16.2, -19.46, 4.0, 'b'],
    // Sagittarius
    ['Kaus Australis', 18.4, -34.38, 1.8, 'b'],
    ['Nunki', 18.92, -26.3, 2.1, 'b'],
    ['Ascella', 19.04, -29.88, 2.6],
    ['Kaus Media', 18.35, -29.83, 2.7, 'r'],
    ['Kaus Borealis', 18.47, -25.42, 2.8, 'r'],
    ['Albaldah', 19.16, -21.02, 2.9],
    ['Alnasl', 18.1, -30.42, 3.0, 'r'],
    ['Eta Sgr', 18.29, -36.76, 3.1, 'r'],
    ['Phi Sgr', 18.76, -26.99, 3.2, 'b'],
    ['Tau Sgr', 19.12, -27.67, 3.3, 'r'],
    ['Xi2 Sgr', 18.96, -21.11, 3.5],
    ['Omicron Sgr', 19.08, -21.74, 3.8],
    ['Mu Sgr', 18.23, -21.06, 3.8, 'b'],
    ['Rho1 Sgr', 19.36, -17.85, 3.9],
    // Libra
    ['Zubeneschamali', 15.28, -9.38, 2.6, 'b'],
    ['Zubenelgenubi', 14.85, -16.04, 2.7],
    ['Brachium', 15.07, -25.28, 3.3, 'r'],
    ['Upsilon Lib', 15.62, -28.14, 3.6, 'r'],
    ['Tau Lib', 15.64, -29.78, 3.7, 'b'],
    ['Gamma Lib', 15.59, -14.79, 3.9],
    // Ophiuchus
    ['Rasalhague', 17.58, 12.56, 2.1],
    ['Sabik', 17.17, -15.72, 2.4],
    ['Zeta Oph', 16.62, -10.57, 2.6, 'b'],
    ['Yed Prior', 16.24, -3.69, 2.7, 'r'],
    ['Cebalrai', 17.72, 4.57, 2.8, 'r'],
    ['Kappa Oph', 16.96, 9.38, 3.2, 'r'],
    ['Yed Posterior', 16.31, -4.69, 3.2],
    ['Theta Oph', 17.37, -25.0, 3.3, 'b'],
    ['Nu Oph', 17.98, -9.77, 3.3, 'r'],
    ['Gamma Oph', 17.8, 2.71, 3.8],
    ['Lambda Oph', 16.52, 1.98, 3.8],
    ['67 Oph', 18.01, 2.93, 4.0],
    // Serpens
    ['Unukalhai', 15.74, 6.43, 2.6, 'r'],
    ['Eta Ser', 18.36, -2.9, 3.3, 'r'],
    ['Mu Ser', 15.83, -3.43, 3.5],
    ['Xi Ser', 17.63, -15.4, 3.5],
    ['Beta Ser', 15.77, 15.42, 3.7],
    ['Epsilon Ser', 15.85, 4.48, 3.7],
    ['Delta Ser', 15.58, 10.54, 3.8],
    // Aquila and Scutum
    ['Altair', 19.85, 8.87, 0.8],
    ['Tarazed', 19.77, 10.61, 2.7, 'r'],
    ['Okab', 19.09, 13.86, 3.0],
    ['Theta Aql', 20.19, -0.82, 3.2, 'b'],
    ['Delta Aql', 19.42, 3.11, 3.4],
    ['Lambda Aql', 19.1, -4.88, 3.4, 'b'],
    ['Alshain', 19.92, 6.41, 3.7],
    ['Eta Aql', 19.87, 1.01, 3.9],
    ['Alpha Sct', 18.59, -8.24, 3.9, 'r'],
    ['Beta Sct', 18.79, -4.75, 4.2],
    // Capricornus and Aquarius
    ['Dabih', 20.35, -14.78, 3.1, 'r'],
    ['Algedi', 20.3, -12.54, 3.6],
    ['Sadalsuud', 21.53, -5.57, 2.9],
    ['Deneb Algedi', 21.78, -16.13, 2.8],
    ['Albali', 20.79, -9.5, 3.8],
    ['Nashira', 21.67, -16.66, 3.7],
    ['Zeta Cap', 21.44, -22.41, 3.7],
    ['Psi Cap', 20.77, -25.27, 4.1],
    // Virgo, Corvus and Hydra, setting on the right
    ['Spica', 13.42, -11.16, 1.0, 'b'],
    ['Porrima', 12.69, -1.45, 2.7],
    ['Vindemiatrix', 13.04, 10.96, 2.8, 'r'],
    ['Heze', 13.58, -0.6, 3.4],
    ['Minelauva', 12.93, 3.4, 3.4, 'r'],
    ['109 Vir', 14.77, 1.89, 3.7],
    ['Mu Vir', 14.72, -5.66, 3.9],
    ['Syrma', 14.27, -6.0, 4.1],
    ['Kappa Vir', 14.21, -10.27, 4.2, 'r'],
    ['Gamma Hya', 13.32, -23.17, 3.0],
    ['Pi Hya', 14.11, -26.68, 3.3, 'r'],
    // Centaurus and Lupus, just above the hills
    ['Menkent', 14.11, -36.37, 2.1, 'r'],
    ['Beta Lup', 14.98, -43.13, 2.7, 'b'],
    ['Gamma Lup', 15.59, -41.17, 2.8, 'b'],
    ['Delta Lup', 15.36, -40.65, 3.2, 'b'],
    ['Eta Lup', 16.0, -38.4, 3.4, 'b'],
    ['Phi1 Lup', 15.36, -36.26, 3.6, 'r'],
    ['Chi Lup', 15.85, -33.63, 3.9, 'b'],
    // Delphinus and Pegasus, rising far to the left, and Leo, setting far to the right
    ['Rotanev', 20.63, 14.6, 3.6],
    ['Sualocin', 20.66, 15.91, 3.8, 'b'],
    ['Delta Del', 20.72, 15.07, 4.4],
    ['Enif', 21.74, 9.88, 2.4, 'r'],
    ['Markab', 23.08, 15.21, 2.5, 'b'],
    ['Scheat', 23.06, 28.08, 2.4, 'r'],
    ['Matar', 22.72, 30.22, 2.9],
    ['Homam', 22.69, 10.83, 3.4],
    ['Biham', 22.17, 6.2, 3.5],
    ['Sadalmelik', 22.1, -0.32, 2.9, 'r'],
    ['Sadachbia', 22.36, -1.39, 3.9],
    ['Denebola', 11.82, 14.57, 2.1],
    ['Zosma', 11.24, 20.52, 2.6],
    // Higher up: Boötes, Corona Borealis and Hercules
    ['Arcturus', 14.26, 19.18, -0.05, 'r'],
    ['Muphrid', 13.91, 18.4, 2.7],
    ['Izar', 14.75, 27.07, 2.4, 'r'],
    ['Alphecca', 15.58, 26.71, 2.2],
    ['Kornephoros', 16.5, 21.49, 2.8],
    ['Rasalgethi', 17.24, 14.39, 3.1, 'r'],
    ['Gamma Her', 16.37, 19.15, 3.7]
];

export interface Star {
    name: string;
    x: number;
    y: number;
    r: number;
    tint?: 'r' | 'b';
}

const rad = (degrees: number) => (degrees * Math.PI) / 180;

/** Where each star stands in a picture of the given size, seen from the ground. */
export function nightSky({ width, height, centreX, horizonY, perDegree }: Record<'width' | 'height' | 'centreX' | 'horizonY' | 'perDegree', number>): Star[] {
    const lat = rad(LATITUDE);
    const up = rad(LOOKING_UP);
    const scale = (perDegree * 180) / Math.PI;
    // Stereographic projection keeps the shapes of the constellations.
    const project = (altitude: number, turn: number) => {
        const k = 2 / (1 + Math.sin(up) * Math.sin(altitude) + Math.cos(up) * Math.cos(altitude) * Math.cos(turn));
        return [k * Math.cos(altitude) * Math.sin(turn), k * (Math.cos(up) * Math.sin(altitude) - Math.sin(up) * Math.cos(altitude) * Math.cos(turn))] as const;
    };
    const horizon = project(0, 0)[1];

    return CATALOGUE.flatMap(([name, ra, dec, magnitude, tint]) => {
        const hour = rad((SIDEREAL - ra) * 15);
        const d = rad(dec);
        const altitude = Math.asin(Math.sin(lat) * Math.sin(d) + Math.cos(lat) * Math.cos(d) * Math.cos(hour));
        const azimuth = Math.atan2(Math.sin(hour), Math.cos(hour) * Math.sin(lat) - Math.tan(d) * Math.cos(lat)) + Math.PI;
        if (altitude <= 0) return [];
        const [px, py] = project(altitude, azimuth - rad(FACING));
        const x = centreX + px * scale;
        const y = horizonY - (py - horizon) * scale;
        if (x < 0 || x > width || y < 0 || y > height) return [];
        return [{ name, x: +x.toFixed(1), y: +y.toFixed(1), r: +Math.max(1, 4.3 - magnitude * 0.82).toFixed(2), tint }];
    });
}
