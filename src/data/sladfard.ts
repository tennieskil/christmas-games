// Tomtens slädfärd: the second phone has these maps, the main phone steers blind.
// S = start, P = present, H = home, . = snow, and the obstacles below.
export const obstacles: Record<string, { emoji: string; crash: string }> = {
    T: { emoji: "🌲", crash: "in i en gran" },
    O: { emoji: "🕳️", crash: "ner i en vak" },
    R: { emoji: "🦌", crash: "på en sovande ren" },
};

export interface Tour {
    rows: string[];
    /** Left and right are swapped */
    isDizzy?: boolean;
}

export const tours: Tour[] = [
    { rows: ["S.T.H", ".T...", "...R.", "T.O..", "P...T"] },
    { rows: ["P.T..S", "..OT..", "T....R", "..RT..", ".T...P", "H..O.T"] },
    { rows: ["T..P.O.", "..T..TP", ".RT.T..", "...S..T", "T.T.TR.", "P.O....", "..TR.TH"], isDizzy: true },
];

export const cellName = (row: number, col: number) => `${String.fromCharCode(65 + col)}${row + 1}`;

export function findCells(tour: Tour, symbol: string): [row: number, col: number][] {
    return tour.rows.flatMap((line, row) =>
        line.split("").flatMap((c, col): [number, number][] => (c === symbol ? [[row, col]] : []))
    );
}
