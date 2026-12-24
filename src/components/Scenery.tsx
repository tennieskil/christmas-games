// Deterministic pseudo-random so server and client render the same snow.
const rand = (seed: number) => {
    const x = Math.sin(seed * 127.1) * 43758.5453;
    return Math.round((x - Math.floor(x)) * 1000) / 1000;
};

const STARS = Array.from({ length: 70 }, (_, i) => ({
    cx: rand(i + 1) * 1000,
    cy: rand(i + 101) * 600,
    r: 0.6 + rand(i + 201) * 1.4,
}));

const FLAKES = Array.from({ length: 60 }, (_, i) => {
    const size = 3 + Math.round(rand(i + 301) * 6);
    const duration = 9 + Math.round(rand(i + 401) * 14);
    return {
        left: `${rand(i + 501) * 100}%`,
        width: size,
        height: size,
        opacity: 0.35 + size / 16,
        animationDuration: `${duration}s`,
        animationDelay: `-${rand(i + 601) * duration}s`,
        "--drift": `${Math.round(rand(i + 701) * 160 - 80)}px`,
        "--rest": `${rand(i + 801) * 100}%`,
    } as React.CSSProperties;
});

const forest = (color: string, seed: number) => {
    const trees = Array.from({ length: 14 }, (_, i) => {
        const x = i * 50 + 25;
        const h = 90 + rand(seed + i) * 85;
        const tier = (top: number, w: number, bottom: number) =>
            `M${x} ${200 - h * top}L${x + w} ${200 - h * bottom}H${x - w}Z`;
        return tier(1, 15, 0.62) + tier(0.78, 22, 0.36) + tier(0.55, 30, 0.08);
    }).join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 200"><path fill="${color}" d="${trees}M0 145H700V200H0Z"/></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const BACK_FOREST = forest("#1d3a5a", 11);
const FRONT_FOREST = forest("#0b1a2e", 51);

export default function Scenery() {
    return (
        <div aria-hidden className="sky fixed inset-0 -z-10 overflow-hidden pointer-events-none">
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMin slice">
                {STARS.map((star, i) => (
                    <circle key={i} {...star} fill="#fcf4e1" opacity={0.75} />
                ))}
            </svg>
            <div className="aurora" />
            <div className="aurora" />
            <div className="absolute bottom-10 inset-x-0 h-52" style={{ background: `${BACK_FOREST} 0 100% / auto 100% repeat-x` }} />
            <div className="absolute bottom-0 inset-x-0 h-40" style={{ background: `${FRONT_FOREST} -90px 100% / auto 100% repeat-x` }} />
            {FLAKES.map((style, i) => (
                <span key={i} className="flake" style={style} />
            ))}
        </div>
    );
}
