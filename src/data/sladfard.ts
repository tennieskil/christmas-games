// Tomtens slädfärd: the second phone has these maps, the main phone steers blind.
// S = start, P = present, H = home, . = snow, and the obstacles below.
export const obstacles: Record<string, { emoji: string; crash: string }> = {
    T: { emoji: "🌲", crash: "in i en gran" },
    O: { emoji: "🕳️", crash: "ner i en vak" },
    R: { emoji: "🦌", crash: "på en sovande ren" },
};

export interface Tour {
    rows: string[];
    /** The sled slides until a tree or the edge stops it. It must stop at home, but picks up presents on the way. */
    isIce?: boolean;
}

export const tours: Tour[] = [
    { rows: ["S.T.H", ".T...", "...R.", "T.O..", "P...T"] },
    { rows: [".....O", "...OT.", "P....T", "..STTT", "T.....", "..H..."], isIce: true },
    { rows: ["HP....T", "..OP..T", ".OT....", "T..TO..", "..T....", "S.....O", "....T.T"], isIce: true },
];

export const cellName = (row: number, col: number) => `${String.fromCharCode(65 + col)}${row + 1}`;

export function findCells(tour: Tour, symbol: string): [row: number, col: number][] {
    return tour.rows.flatMap((line, row) =>
        line.split("").flatMap((c, col): [number, number][] => (c === symbol ? [[row, col]] : []))
    );
}

export interface Move {
    row: number;
    col: number;
    /** Presents passed on the way */
    presents: string[];
    /** The obstacle that was hit, if any */
    crash?: { text: string; cell: string };
}

/** One press of an arrow: one step on snow, or a slide on ice. */
export function move(tour: Tour, row: number, col: number, dRow: number, dCol: number): Move {
    const presents: string[] = [];
    for (;;) {
        const cell = tour.rows[row + dRow]?.[col + dCol];
        if (!cell || (tour.isIce && cell === "T")) return { row, col, presents };
        row += dRow;
        col += dCol;
        if (obstacles[cell]) return { row, col, presents, crash: { text: obstacles[cell].crash, cell: cellName(row, col) } };
        if (cell === "P") presents.push(cellName(row, col));
        if (!tour.isIce) return { row, col, presents };
    }
}
