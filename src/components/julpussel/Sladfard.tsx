"use client";

import { cellName, findCells, obstacles, Tour, tours } from "@/data/sladfard";
import { useStoredState } from "@/hooks/useStoredState";
import { CheckProps } from "./CheckButton";

function SnowGrid({ tour, content }: { tour: Tour; content: (row: number, col: number) => string }) {
    const size = tour.rows.length;
    const range = [...Array(size).keys()];
    return (
        <div
            className="grid gap-1 w-full max-w-md mx-auto select-none"
            style={{ gridTemplateColumns: `1.25rem repeat(${size}, minmax(0, 1fr))` }}
        >
            <span />
            {range.map((col) => <span key={col} className="text-center text-sm font-bold">{cellName(0, col)[0]}</span>)}
            {range.map((row) => [
                <span key={`row-${row}`} className="flex items-center justify-center text-sm font-bold">{row + 1}</span>,
                ...range.map((col) => (
                    <div
                        key={cellName(row, col)}
                        data-cell={cellName(row, col)}
                        className="aspect-square rounded-lg flex items-center justify-center text-3xl bg-sky-100 border border-sky-300"
                    >
                        {content(row, col)}
                    </div>
                )),
            ])}
        </div>
    );
}

const directions = {
    up: { label: "Upp", arrow: "↑", place: "col-start-2 row-start-1", row: -1, col: 0 },
    left: { label: "Vänster", arrow: "←", place: "col-start-1 row-start-2", row: 0, col: -1 },
    right: { label: "Höger", arrow: "→", place: "col-start-3 row-start-2", row: 0, col: 1 },
    down: { label: "Ner", arrow: "↓", place: "col-start-2 row-start-3", row: 1, col: 0 },
};

interface SledState {
    tour: number;
    row: number;
    col: number;
    /** Names of the cells where presents have been picked up */
    taken: string[];
    message: string;
}

const startOf = (tour: number, message: string): SledState => {
    const [row, col] = findCells(tours[tour], "S")[0];
    return { tour, row, col, taken: [], message };
};

export default function Sladfard({ lockLeft, onAnswer }: CheckProps) {
    const [sled, setSled] = useStoredState<SledState>("board_sladfard", startOf(0, "Fråga andra mobilen vart ni ska!"));
    const tour = tours[sled.tour];
    const presentCount = findCells(tour, "P").length;

    const drive = (d: { row: number; col: number }) => {
        const row = sled.row + d.row;
        const col = sled.col + (tour.isDizzy ? -d.col : d.col);
        const cell = tour.rows[row]?.[col];
        const name = cellName(row, col);
        if (!cell) {
            setSled({ ...sled, message: "Där tar kartan slut." });
            return;
        }
        if (obstacles[cell]) {
            setSled(startOf(sled.tour, `Krasch! Ni körde ${obstacles[cell].crash} på ${name}. Börja om turen.`));
            onAnswer(false);
            return;
        }
        const isNewPresent = cell === "P" && !sled.taken.includes(name);
        const taken = isNewPresent ? [...sled.taken, name] : sled.taken;
        if (cell === "H" && taken.length === presentCount) {
            if (sled.tour === tours.length - 1) onAnswer(true);
            else setSled(startOf(sled.tour + 1, `Framme! Nu börjar tur ${sled.tour + 2}. Byt karta på andra mobilen.`));
            return;
        }
        const message = isNewPresent
            ? "Ni hittade ett paket!"
            : cell === "H" ? "Ni hittade stugan, men saknar paket." : "";
        setSled({ ...sled, row, col, taken, message });
    };

    return (
        <div className="space-y-4 touch-manipulation">
            <p className="text-center text-lg font-bold">
                Tur {sled.tour + 1} av {tours.length} · 🎁 {sled.taken.length} av {presentCount}
            </p>
            <SnowGrid tour={tour} content={(row, col) => (row === sled.row && col === sled.col ? "🛷" : "")} />
            <p role="status" className="min-h-12 flex items-center justify-center text-center font-bold">
                {lockLeft > 0 ? `${sled.message} Tomten borstar av sig snön (${lockLeft} s).` : sled.message}
            </p>
            <div className="grid grid-cols-3 gap-2 w-64 mx-auto">
                {Object.values(directions).map((d) => (
                    <button
                        key={d.label}
                        onClick={() => drive(d)}
                        disabled={lockLeft > 0}
                        aria-label={d.label}
                        className={`${d.place} h-16 rounded-xl bg-secondary text-white text-3xl font-bold active:scale-95 disabled:opacity-40`}
                    >
                        {d.arrow}
                    </button>
                ))}
            </div>
        </div>
    );
}

export function SladfardMap() {
    const [current, setCurrent] = useStoredState("second_tour", 0);
    const tour = tours[current];
    const symbols: Record<string, string> = { S: "🚩", P: "🎁", H: "🏠" };
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
                {tours.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setCurrent(i)}
                        aria-pressed={i === current}
                        className={`rounded-lg py-3 font-bold border-2 ${i === current ? "bg-secondary text-white border-secondary" : "bg-white text-gray-900 border-gray-300"}`}
                    >
                        Tur {i + 1}
                    </button>
                ))}
            </div>
            {tour.isDizzy && (
                <p className="bg-accent text-ink rounded-lg p-3 font-bold">
                    Oj, Rudolf har druckit glögg! Nu svänger han åt fel håll. Trycker föraren på höger åker släden åt vänster, och tvärtom. Säg det till föraren!
                </p>
            )}
            <SnowGrid tour={tour} content={(row, col) => {
                const cell = tour.rows[row][col];
                return symbols[cell] ?? obstacles[cell]?.emoji ?? "";
            }} />
            <p className="text-center">🚩 start · 🎁 paket · 🏠 stugan</p>
            <p className="text-center">Akta er för 🌲 granar, 🕳️ vakar och 🦌 sovande renar!</p>
        </div>
    );
}
