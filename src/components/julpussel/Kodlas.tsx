"use client";

import { getHalf, KOD_DIGITS, kodGuesses, kodSolution, Phone } from "@/data/julpussel";
import { useStoredState } from "@/hooks/useStoredState";
import CheckButton, { CheckProps } from "./CheckButton";

export function FeedbackSymbols({ right, misplaced, wrong }: { right: number; misplaced: number; wrong: number }) {
    const symbols = [
        ...Array(right).fill({ text: "✓", label: "rätt plats", style: "bg-green-700 text-white" }),
        ...Array(misplaced).fill({ text: "↔", label: "fel plats", style: "bg-amber-300 text-gray-900" }),
        ...Array(wrong).fill({ text: "✕", label: "finns inte", style: "bg-gray-300 text-gray-700" }),
    ];
    return (
        <span className="flex gap-1 shrink-0">
            {symbols.map((s, i) => (
                <span key={i} role="img" aria-label={s.label} className={`w-7 h-7 rounded-md flex items-center justify-center font-black ${s.style}`}>
                    {s.text}
                </span>
            ))}
        </span>
    );
}

export function KodHalf({ phone }: { phone: Phone }) {
    return (
        <ul className="space-y-2">
            {getHalf(kodGuesses, phone).map((g) => (
                <li key={g.digits.join("")} className="flex items-center justify-between gap-2 bg-white text-gray-900 rounded-xl p-3">
                    <span className="flex gap-1">
                        {g.digits.map((d) => (
                            <span key={d} className="w-9 h-10 rounded-md border border-gray-300 flex items-center justify-center text-2xl font-mono font-bold">{d}</span>
                        ))}
                    </span>
                    <FeedbackSymbols {...g} />
                </li>
            ))}
        </ul>
    );
}

interface KodState {
    code: (number | null)[];
    active: number;
    notes: Record<number, "out" | "in">;
}

export default function Kodlas(check: CheckProps) {
    const [state, setState] = useStoredState<KodState>("board_2", { code: [null, null, null, null], active: 0, notes: {} });
    const { code, active, notes } = state;

    const enter = (digit: number) => {
        // All digits differ, so entering one again moves it
        const next = code.map((d, i) => (i === active ? digit : d === digit ? null : d));
        const empty = next.indexOf(null);
        setState({ ...state, code: next, active: empty === -1 ? active : empty });
    };

    const toggleNote = (digit: number) => {
        const next = { ...notes };
        if (!notes[digit]) next[digit] = "out";
        else if (notes[digit] === "out") next[digit] = "in";
        else delete next[digit];
        setState({ ...state, notes: next });
    };

    return (
        <div className="space-y-5 touch-manipulation">
            <section>
                <h2 className="font-sans font-bold mb-2">Gissningar (andra mobilen har fler)</h2>
                <KodHalf phone="main" />
            </section>

            <section>
                <h2 className="font-sans font-bold">Anteckningar</h2>
                <p className="text-sm mb-2">Tryck: röd = finns inte i koden, grön = finns i koden.</p>
                <div className="grid grid-cols-8 gap-1">
                    {KOD_DIGITS.map((d) => (
                        <button
                            key={d}
                            onClick={() => toggleNote(d)}
                            aria-label={`Anteckning ${d}: ${notes[d] === "out" ? "finns inte" : notes[d] === "in" ? "finns" : "vet inte"}`}
                            className={`h-11 rounded-lg text-lg font-bold border ${notes[d] === "out"
                                ? "bg-red-100 text-red-700 border-red-300 line-through"
                                : notes[d] === "in"
                                    ? "bg-green-700 text-white border-green-700"
                                    : "bg-white text-gray-900 border-gray-300"}`}
                        >
                            {d}
                        </button>
                    ))}
                </div>
            </section>

            <section>
                <h2 className="font-sans font-bold mb-2">Lagets kod</h2>
                <div className="flex justify-center gap-3 mb-3">
                    {code.map((d, i) => (
                        <button
                            key={i}
                            onClick={() => setState({ ...state, active: i })}
                            aria-label={`Plats ${i + 1}: ${d ?? "tom"}`}
                            className={`w-16 h-20 rounded-xl bg-white text-gray-900 text-4xl font-mono font-black border-4 ${i === active ? "border-accent" : "border-gray-300"}`}
                        >
                            {d ?? ""}
                        </button>
                    ))}
                </div>
                <div className="grid grid-cols-4 gap-2">
                    {KOD_DIGITS.map((d) => (
                        <button key={d} onClick={() => enter(d)} aria-label={`Skriv ${d}`} className="h-14 rounded-xl bg-secondary text-white text-2xl font-bold active:scale-95">
                            {d}
                        </button>
                    ))}
                </div>
            </section>

            <CheckButton
                {...check}
                ready={!code.includes(null)}
                hint="Fyll i alla fyra siffrorna först."
                isCorrect={() => code.every((d, i) => d === kodSolution[i])}
            />
        </div>
    );
}
