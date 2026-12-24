// Each motif is a knitting chart: X = pattern yarn, anything else = background yarn.
const HORSE = [
    "...XX........",
    "..XXX........",
    ".XXXXX......X",
    "XXXXXXX....XX",
    "X..XXXXXXXXXX",
    "...XXXXXXXXXX",
    "...XXXXXXXXXX",
    "...XXXXXXXXX.",
    "...XXX...XXX.",
    "...XX....XX..",
    "...XX....XX..",
];
const TREE = [
    "....X....",
    "...XXX...",
    "..XXXXX..",
    "...XXX...",
    "..XXXXX..",
    ".XXXXXXX.",
    "..XXXXX..",
    ".XXXXXXX.",
    "XXXXXXXXX",
    "....X....",
    "....X....",
];
const STAR = [
    "...X...X...",
    "...XX.XX...",
    "...XXXXX...",
    "XXX.XXX.XXX",
    ".XXX.X.XXX.",
    "..XX...XX..",
    ".XXX.X.XXX.",
    "XXX.XXX.XXX",
    "...XXXXX...",
    "...XX.XX...",
    "...X...X...",
];

const middle = HORSE.map((_, i) => [HORSE, TREE, STAR, TREE].map((motif) => motif[i]).join("..") + "..");
const width = middle[0].length;
const row = (unit: string) => unit.repeat(width).slice(0, width);
const chart = [row("X."), row(".X"), row("."), ...middle, row("."), row(".X"), row("X.")];

const stitches = (match: (cell: string) => boolean) =>
    chart
        .flatMap((line, y) =>
            [...line].map((cell, x) => (match(cell) ? `M${x * 8} ${y * 8}l4 3v7l-4-3zm8 0l-4 3v7l4-3z` : ""))
        )
        .join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width * 8} ${chart.length * 8}"><path fill="#7d1c13" d="M0 0h999v999H0z"/><path fill="#a62a1e" d="${stitches((c) => c !== "X")}"/><path fill="#fcf4e1" d="${stitches((c) => c === "X")}"/></svg>`;
const backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

export default function KnitBand({ className = "h-14" }: { className?: string }) {
    return (
        <div
            aria-hidden
            className={className}
            style={{ backgroundImage, backgroundSize: "auto 100%", backgroundRepeat: "repeat-x", backgroundPosition: "center" }}
        />
    );
}
