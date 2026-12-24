"use client";

import { getHalf, klappClues, klappPeople, klappPresents, klappSolution, Phone } from "@/data/julpussel";
import { useStoredState } from "@/hooks/useStoredState";
import CheckButton, { CheckProps } from "./CheckButton";

export function KlappHalf({ phone }: { phone: Phone }) {
    const [used, setUsed] = useStoredState<string[]>("used_clues", []);
    return (
        <div>
            <ul className="space-y-2">
                {getHalf(klappClues, phone).map(({ text }) => {
                    const isUsed = used.includes(text);
                    return (
                        <li key={text}>
                            <button
                                onClick={() => setUsed(isUsed ? used.filter((t) => t !== text) : [...used, text])}
                                aria-pressed={isUsed}
                                className={`w-full text-left bg-white text-gray-900 rounded-xl p-3 text-lg ${isUsed ? "line-through opacity-60" : ""}`}
                            >
                                {text}
                            </button>
                        </li>
                    );
                })}
            </ul>
            <p className="text-sm mt-2">Tryck på en ledtråd för att stryka den när ni är klara med den.</p>
        </div>
    );
}

const people = klappPeople.map((name) => ({ emoji: "", name }));
const places = ["1:a", "2:a", "3:a", "4:a", "5:a"].map((name) => ({ emoji: "", name }));
const tables = [
    { title: "Vem fick vad?", rows: people, cols: klappPresents },
    { title: "Vem öppnade när?", rows: people, cols: places },
    { title: "Klapp och ordning", rows: klappPresents, cols: places },
];
const FIVE = [0, 1, 2, 3, 4];

interface KlappState {
    tab: number;
    /** "table-row-col" */
    marks: Record<string, "x" | "v">;
}

export default function Klappar(check: CheckProps) {
    const [state, setState] = useStoredState<KlappState>("board_3", { tab: 0, marks: {} });
    const { tab, marks } = state;
    const table = tables[tab];

    const isTicked = (t: number, row: number, col: number) => marks[`${t}-${row}-${col}`] === "v";
    const isRuledOut = (row: number, col: number) =>
        FIVE.some((i) => (i !== row && isTicked(tab, i, col)) || (i !== col && isTicked(tab, row, i)));
    const tickedCols = (t: number) => FIVE.map((row) => FIVE.findIndex((col) => isTicked(t, row, col)));

    const tap = (row: number, col: number) => {
        const key = `${tab}-${row}-${col}`;
        const next = { ...marks };
        if (!marks[key]) next[key] = "x";
        else if (marks[key] === "x") next[key] = "v";
        else delete next[key];
        setState({ ...state, marks: next });
    };

    return (
        <div className="space-y-4">
            {/* Stays in view while the clues scroll, unless the screen is too low */}
            <div className="[@media(min-height:600px)]:sticky top-2 z-10 bg-snow text-gray-900 rounded-2xl p-2 shadow-lg touch-manipulation select-none">
                <div className="grid grid-cols-3 gap-1 mb-2">
                    {tables.map((t, i) => (
                        <button
                            key={t.title}
                            onClick={() => setState({ ...state, tab: i })}
                            aria-pressed={i === tab}
                            className={`rounded-lg px-1 py-2 text-sm font-bold leading-tight ${i === tab ? "bg-secondary text-white" : "bg-white"}`}
                        >
                            {t.title}
                        </button>
                    ))}
                </div>
                <div className="grid gap-1" style={{ gridTemplateColumns: "5.25rem repeat(5, minmax(0, 1fr))" }}>
                    <span />
                    {table.cols.map((c) => (
                        <span key={c.name} className="text-center text-xs font-bold leading-tight self-end">
                            {c.emoji && <span className="block text-xl">{c.emoji}</span>}{c.name}
                        </span>
                    ))}
                    {table.rows.map((r, row) => [
                        <span key={r.name} className="flex items-center text-sm font-bold">{r.emoji} {r.name}</span>,
                        ...table.cols.map((c, col) => {
                            const ruledOut = isRuledOut(row, col);
                            const mark = ruledOut ? "x" : marks[`${tab}-${row}-${col}`];
                            return (
                                <button
                                    key={`${r.name}-${c.name}`}
                                    onClick={() => tap(row, col)}
                                    disabled={ruledOut}
                                    aria-label={`${r.name}, ${c.name}: ${mark === "v" ? "ja" : mark === "x" ? "nej" : "tom"}`}
                                    className={`h-11 rounded-lg text-xl font-black border border-gray-300 ${mark === "v"
                                        ? "bg-green-700 text-white"
                                        : ruledOut ? "bg-gray-100 text-gray-300" : "bg-white text-primary"}`}
                                >
                                    {mark === "v" ? "✓" : mark === "x" ? "✕" : ""}
                                </button>
                            );
                        }),
                    ])}
                </div>
            </div>

            <section>
                <h2 className="font-sans font-bold mb-2">Ledtrådar (andra mobilen har fler)</h2>
                <KlappHalf phone="main" />
            </section>

            <CheckButton
                {...check}
                ready={![...tickedCols(0), ...tickedCols(1)].includes(-1)}
                hint="Sätt fem bockar i ”Vem fick vad?” och fem i ”Vem öppnade när?” först. Den tredje tabellen är bara till hjälp."
                isCorrect={() =>
                    FIVE.every((p) => isTicked(0, p, klappSolution.present[p]) && isTicked(1, p, klappSolution.order[p]))
                }
            />
        </div>
    );
}
