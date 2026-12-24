// SPOILERS: this file contains the solutions to Tomtens kodlås and Vem fick vilken klapp?.
// The maps for Tomtens slädfärd are in sladfard.ts.
// `node scripts/verify-julpussel.mjs` proves that each has exactly one solution.

export interface JulpusselGame {
    id: number;
    /** puzzle_id in puzzle_completions. Matchsticks use 1-5, and 101 was Paketjakten. */
    dbId: number;
    title: string;
    emoji: string;
    /** Shown on the main phone once the timer runs. Opens the other half on the second phone. */
    startCode: string;
}

export const julpusselGames: JulpusselGame[] = [
    { id: 1, dbId: 104, title: "Tomtens slädfärd", emoji: "🛷", startCode: "SKARE" },
    { id: 2, dbId: 102, title: "Tomtens kodlås", emoji: "🔐", startCode: "LYKTA" },
    { id: 3, dbId: 103, title: "Vem fick vilken klapp?", emoji: "🎀", startCode: "KVIST" },
];

export type Phone = "main" | "second";

/** Each team has two phones, and every second item goes to each. */
export function getHalf<T>(items: T[], phone: Phone): T[] {
    return items.filter((_, i) => i % 2 === (phone === "main" ? 0 : 1));
}

// Paketjakten, no longer in the sequence: * = present, # = number square, . = empty snow
const paketRows = [
    ".#.##.",
    "#*.*#.",
    "##...*",
    "#*.#.#",
    "*.#.*#",
    "#*##*.",
];
export const PAKET_WIDTH = paketRows.length;
const paketCells = paketRows.join("").split("");
export const paketPresents = paketCells.flatMap((c, i) => (c === "*" ? [i] : []));

export function paketNeighbours(index: number): number[] {
    const row = Math.floor(index / PAKET_WIDTH);
    const col = index % PAKET_WIDTH;
    return paketCells.flatMap((_, i) => {
        const dRow = Math.abs(Math.floor(i / PAKET_WIDTH) - row);
        const dCol = Math.abs((i % PAKET_WIDTH) - col);
        return i !== index && dRow <= 1 && dCol <= 1 ? [i] : [];
    });
}

export const paketNumbers = paketCells.flatMap((c, index) =>
    c === "#" ? [{ index, count: paketNeighbours(index).filter((n) => paketPresents.includes(n)).length }] : []
);

// 2. Tomtens kodlås
export const KOD_DIGITS = [1, 2, 3, 4, 5, 6, 7, 8];
export const kodSolution = [3, 7, 8, 2];

export function kodFeedback(guess: number[], code: number[]) {
    const right = guess.filter((d, i) => code[i] === d).length;
    const misplaced = guess.filter((d, i) => code[i] !== d && code.includes(d)).length;
    return { right, misplaced, wrong: guess.length - right - misplaced };
}

export const kodGuesses = [
    [7, 6, 1, 5],
    [7, 4, 8, 3],
    [8, 2, 4, 3],
    [1, 4, 5, 6],
    [3, 4, 2, 6],
    [2, 5, 1, 6],
].map((digits) => ({ digits, ...kodFeedback(digits, kodSolution) }));

// 3. Vem fick vilken klapp?
export const klappPeople = ["Tomten", "Lucia", "Rudolf", "Grinchen", "Snögubben"];
export const klappPresents = [
    { emoji: "🧤", name: "Vantar" },
    { emoji: "📖", name: "Bok" },
    { emoji: "🧸", name: "Nalle" },
    { emoji: "🎲", name: "Spel" },
    { emoji: "🍫", name: "Choklad" },
];

/** Both lists are indexed by person. `order` is 0 for the one who opened first. */
export interface KlappAnswer {
    present: number[];
    order: number[];
}
export const klappSolution: KlappAnswer = { present: [3, 1, 0, 2, 4], order: [2, 0, 3, 1, 4] };

const [TOMTEN, LUCIA, RUDOLF, GRINCHEN, SNOGUBBEN] = [0, 1, 2, 3, 4];
const [VANTAR, BOK, NALLE, SPEL, CHOKLAD] = [0, 1, 2, 3, 4];
const orderOf = (a: KlappAnswer, present: number) => a.order[a.present.indexOf(present)];

export const klappClues: { text: string; holds: (a: KlappAnswer) => boolean }[] = [
    { text: "Spelet öppnades någon gång före vantarna.", holds: (a) => orderOf(a, SPEL) < orderOf(a, VANTAR) },
    { text: "Chokladen öppnades precis efter Rudolfs paket.", holds: (a) => orderOf(a, CHOKLAD) === a.order[RUDOLF] + 1 },
    { text: "Tomten öppnade sitt paket som nummer 3.", holds: (a) => a.order[TOMTEN] === 2 },
    { text: "Boken öppnades någon gång före spelet.", holds: (a) => orderOf(a, BOK) < orderOf(a, SPEL) },
    { text: "Grinchen fick varken boken eller chokladen.", holds: (a) => ![BOK, CHOKLAD].includes(a.present[GRINCHEN]) },
    { text: "Nallen öppnades precis före Tomtens paket.", holds: (a) => orderOf(a, NALLE) === a.order[TOMTEN] - 1 },
    { text: "Rudolfs paket öppnades någon gång efter nallen.", holds: (a) => a.order[RUDOLF] > orderOf(a, NALLE) },
    { text: "Snögubben öppnade sitt paket någon gång efter Lucia.", holds: (a) => a.order[SNOGUBBEN] > a.order[LUCIA] },
];
