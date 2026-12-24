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

const places = ["1:a", "2:a", "3:a", "4:a", "5:a"];

/** The table teams copy on paper before they start. */
export function PaperTable() {
    return (
        <div className="space-y-2">
            <table className="w-full table-fixed border-collapse bg-white text-gray-900 text-center font-bold">
                <tbody>
                    <tr>
                        <td className="border-2 border-gray-900 h-9" />
                        {places.map((place) => <th key={place} className="border-2 border-gray-900">{place}</th>)}
                    </tr>
                    {["Vem", "Klapp"].map((label) => (
                        <tr key={label}>
                            <th className="border-2 border-gray-900 h-14">{label}</th>
                            {places.map((place) => <td key={place} className="border-2 border-gray-900" />)}
                        </tr>
                    ))}
                </tbody>
            </table>
            <p><b>Vem:</b> {klappPeople.join(", ")}</p>
            <p><b>Klapp:</b> {klappPresents.map((p) => p.name).join(", ")}</p>
        </div>
    );
}

interface KlappState {
    /** Index of the person and present chosen for each place */
    who: (number | null)[];
    present: (number | null)[];
}

const columns = [
    { key: "who", title: "Vem", options: klappPeople },
    { key: "present", title: "Klapp", options: klappPresents.map((p) => `${p.emoji} ${p.name}`) },
] as const;

export default function Klappar(check: CheckProps) {
    const empty = places.map(() => null);
    const [state, setState] = useStoredState<KlappState>("board_klappar", { who: empty, present: empty });

    // Everyone and everything is used once, so choosing something again moves it
    const choose = (key: keyof KlappState, place: number, value: number | null) =>
        setState({ ...state, [key]: state[key].map((v, i) => (i === place ? value : v === value ? null : v)) });

    return (
        <div className="space-y-6">
            <section>
                <h2 className="font-sans font-bold mb-2">Ledtrådar (andra mobilen har fler)</h2>
                <KlappHalf phone="main" />
            </section>

            <section>
                <h2 className="font-sans font-bold">Lagets svar</h2>
                <p className="text-sm mb-2">Lös pusslet på papper först. Fyll sedan i svaret här.</p>
                <div className="grid gap-2 items-center" style={{ gridTemplateColumns: "2.25rem repeat(2, minmax(0, 1fr))" }}>
                    <span />
                    {columns.map((c) => <span key={c.key} className="font-bold">{c.title}</span>)}
                    {places.map((place, i) => [
                        <span key={place} className="font-bold">{place}</span>,
                        ...columns.map((c) => (
                            <select
                                key={`${place}-${c.key}`}
                                aria-label={`${c.title}, ${place}`}
                                value={state[c.key][i] ?? ""}
                                onChange={(e) => choose(c.key, i, e.target.value === "" ? null : Number(e.target.value))}
                                className="h-12 w-full rounded-lg border-2 border-primary/50 bg-white text-gray-900 px-2 text-base"
                            >
                                <option value="">Välj</option>
                                {c.options.map((option, value) => <option key={option} value={value}>{option}</option>)}
                            </select>
                        )),
                    ])}
                </div>
            </section>

            <CheckButton
                {...check}
                ready={![...state.who, ...state.present].includes(null)}
                hint="Fyll i alla tio rutorna först."
                isCorrect={() =>
                    state.who.every((person, place) =>
                        person !== null
                        && klappSolution.order[person] === place
                        && klappSolution.present[person] === state.present[place]
                    )
                }
            />
        </div>
    );
}
