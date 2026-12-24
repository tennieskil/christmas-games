// Proves that every tour in Tomtens slädfärd can be driven, and by brute force that the other
// Julpussel games (and the retired Paketjakten) have exactly one solution, can be solved
// without guessing, and need both phones.
// Run: node scripts/verify-julpussel.mjs   (prints no solutions)
import assert from "node:assert/strict";
import {
    getHalf, julpusselGames, KOD_DIGITS, kodFeedback, kodGuesses, kodSolution,
    klappClues, klappSolution, PAKET_WIDTH, paketNeighbours, paketNumbers, paketPresents,
} from "../src/data/julpussel.ts";
import { findCells, move, tours } from "../src/data/sladfard.ts";
import { gameResults, overallStandings } from "../src/lib/standings.ts";

const range = (n) => [...Array(n).keys()];

// --- Tomtens slädfärd: every tour can be driven, and no position is a dead end ---

tours.forEach((tour, i) => {
    assert.ok(tour.rows.every((r) => r.length === tour.rows.length && /^[SPH.TOR]+$/.test(r)));
    assert.equal(findCells(tour, "S").length, 1);
    assert.equal(findCells(tour, "H").length, 1);
    const presentCount = findCells(tour, "P").length;
    const [row, col] = findCells(tour, "S")[0];
    const seen = [{ row, col, taken: [], presses: 0 }];
    const keyOf = (s) => `${s.row},${s.col},${s.taken}`;
    const index = new Map([[keyOf(seen[0]), 0]]);
    const cameFrom = [[]];
    const goals = [];
    for (let at = 0; at < seen.length; at++) {
        const s = seen[at];
        if (tour.rows[s.row][s.col] === "H" && s.taken.length === presentCount) {
            goals.push(at);
            continue;
        }
        for (const [dRow, dCol] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const m = move(tour, s.row, s.col, dRow, dCol);
            if (m.crash) continue;
            const next = { row: m.row, col: m.col, taken: [...new Set([...s.taken, ...m.presents])].sort(), presses: s.presses + 1 };
            const key = keyOf(next);
            if (!index.has(key)) {
                index.set(key, seen.length);
                seen.push(next);
                cameFrom.push([]);
            }
            cameFrom[index.get(key)].push(at);
        }
    }
    assert.ok(goals.length, `Tour ${i + 1} cannot be completed`);
    const canFinish = new Set(goals);
    for (const at of canFinish) cameFrom[at].forEach((from) => canFinish.add(from));
    assert.equal(canFinish.size, seen.length, `Tour ${i + 1} has a dead end`);
    console.log(`Tomtens slädfärd, tour ${i + 1}: ${presentCount} presents, at least ${seen[goals[0]].presses} presses, no dead ends`);
});

// --- Every possible answer to each game, and the ones that fit a set of clues ---

const numberSquares = new Set(paketNumbers.map((n) => n.index));
const snow = range(PAKET_WIDTH ** 2).filter((i) => !numberSquares.has(i));
function solvePaket(numbers) {
    const checks = numbers.map((n) => ({
        count: n.count,
        mask: paketNeighbours(n.index).reduce((m, i) => (snow.includes(i) ? m | (1 << snow.indexOf(i)) : m), 0),
    }));
    const bits = (x) => { let n = 0; for (; x; x &= x - 1) n++; return n; };
    const found = [];
    for (let m = 0; m < 1 << snow.length; m++) {
        if (bits(m) === paketPresents.length && checks.every((c) => bits(m & c.mask) === c.count)) {
            found.push(snow.filter((_, i) => m & (1 << i)));
        }
    }
    return found;
}

const pick = (items, n) => n === 0 ? [[]] : items.flatMap((x) => pick(items.filter((y) => y !== x), n - 1).map((r) => [x, ...r]));
const codes = pick(KOD_DIGITS, 4);
const fitsGuess = (code) => (g) => {
    const f = kodFeedback(g.digits, code);
    return f.right === g.right && f.misplaced === g.misplaced;
};
const solveKod = (guesses) => codes.filter((code) => guesses.every(fitsGuess(code)));

const orders = pick(range(5), 5);
const answers = orders.flatMap((present) => orders.map((order) => ({ present, order })));
const solveKlapp = (clues) => answers.filter((a) => clues.every((c) => c.holds(a)));

const puzzles = [
    { title: "Paketjakten", items: paketNumbers, solve: solvePaket, solution: paketPresents },
    { title: "Tomtens kodlås", items: kodGuesses, solve: solveKod, solution: kodSolution },
    { title: "Vem fick vilken klapp?", items: klappClues, solve: solveKlapp, solution: klappSolution },
];

puzzles.forEach(({ title, items, solve, solution }) => {
    assert.deepEqual(solve(items), [solution], `${title}: not exactly one solution`);
    const main = getHalf(items, "main");
    const second = getHalf(items, "second");
    assert.equal(main.length + second.length, items.length);
    assert.deepEqual(new Set([...main, ...second]), new Set(items), `${title}: the halves do not cover the puzzle`);
    const [mainFits, secondFits] = [solve(main).length, solve(second).length];
    assert.ok(mainFits > 1 && secondFits > 1, `${title}: one half is enough on its own`);
    console.log(`${title}: 1 solution. Main phone alone: ${mainFits} possible, second phone alone: ${secondFits}`);
});

// --- Solvable by deduction: never look at more than one clue (or two number squares) at a time ---

function deducePaket() {
    const known = new Map(paketNumbers.map((n) => [n.index, 0]));
    for (let progress = true; progress;) {
        progress = false;
        const open = paketNumbers.map((n) => {
            const around = paketNeighbours(n.index);
            return {
                cells: around.filter((i) => !known.has(i)),
                left: n.count - around.filter((i) => known.get(i) === 1).length,
            };
        });
        const settle = (cells, value) => cells.forEach((c) => { if (!known.has(c)) { known.set(c, value); progress = true; } });
        for (const { cells, left } of open) {
            if (left === 0) settle(cells, 0);
            else if (left === cells.length) settle(cells, 1);
        }
        if (progress) continue;
        for (const a of open) for (const b of open) {
            if (progress) break;
            const onlyA = a.cells.filter((c) => !b.cells.includes(c));
            const onlyB = b.cells.filter((c) => !a.cells.includes(c));
            if (onlyB.length && b.left - a.left === onlyB.length) { settle(onlyB, 1); settle(onlyA, 0); }
        }
    }
    return known.size === PAKET_WIDTH ** 2;
}
assert.ok(deducePaket(), "Paketjakten needs guessing");

/** Notes are facts like "digit 3 is in place 2". Cross out what no answer fitting one clue allows, and repeat. */
function deduce(candidates, clueTests, factsOf, factCount) {
    let possible = new Set(candidates.flatMap(factsOf));
    for (let before = Infinity; possible.size < before;) {
        before = possible.size;
        for (const test of clueTests) {
            possible = new Set(candidates.filter((c) => test(c) && factsOf(c).every((f) => possible.has(f))).flatMap(factsOf));
        }
    }
    return possible.size === factCount;
}
assert.ok(
    deduce(codes, kodGuesses.map((g) => (code) => fitsGuess(code)(g)), (code) => KOD_DIGITS.map((d) => `${d}@${code.indexOf(d)}`), 8),
    "Kodlås needs guessing"
);
assert.ok(
    deduce(answers, klappClues.map((c) => c.holds), (a) => range(5).flatMap((p) => [
        `person ${p} present ${a.present[p]}`, `person ${p} order ${a.order[p]}`, `present ${a.present[p]} order ${a.order[p]}`,
    ]), 15),
    "Klappar needs guessing"
);
console.log("The logic puzzles can be solved without guessing");

assert.equal(new Set(julpusselGames.map((g) => g.startCode)).size, julpusselGames.length);

// --- Leaderboard: ties, duplicate submissions and messy team names ---

const row = (team_name, puzzle_id, duration_seconds, minute) =>
    ({ team_name, puzzle_id, duration_seconds, completed_at: new Date(Date.UTC(2026, 11, 24, 18, minute)).toISOString() });
const rows = [
    row("Lag Ett", 101, 200, 5), row("lag ett ", 101, 10, 30), row(" LAG ETT", 102, 300, 15),
    row("Lag Två", 101, 100, 6), row("Lag Två", 102, 300, 16),
    row("Lag Tre", 101, 900, 7), row("Lag Tre", 102, 900, 20), row("Lag Tre", 103, 900, 40),
    row("Lag Fyra", 102, 400, 9), row("Lag Fyra", 101, 100, 8),
    row("Gammalt lag", 1, 5, 1),
];
for (const input of [rows, [...rows].reverse()]) {
    const table = overallStandings(input, [101, 102, 103]).map((t) => [t.rank, t.teamName.toLowerCase(), t.solved.length, t.totalSeconds]);
    assert.deepEqual(table.slice(0, 2), [[1, "lag tre", 3, 2700], [2, "lag två", 2, 400]]);
    // Equal games and equal time share a rank
    assert.deepEqual(table.slice(2).sort((a, b) => a[1] < b[1] ? -1 : 1), [[3, "lag ett", 2, 500], [3, "lag fyra", 2, 500]]);
    assert.equal(gameResults(input, 101).length, 4);
}
console.log("Leaderboard standings are correct");
