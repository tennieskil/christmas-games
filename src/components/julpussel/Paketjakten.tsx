"use client";

import { getHalf, paketNumbers, paketPresents, PAKET_WIDTH, Phone } from "@/data/julpussel";
import { useStoredState } from "@/hooks/useStoredState";
import CheckButton, { CheckProps } from "./CheckButton";

type Marks = Record<number, "gift" | "empty">;

const columns = Array.from({ length: PAKET_WIDTH }, (_, i) => String.fromCharCode(65 + i));

function PaketGrid({ phone, marks, onChange }: {
    phone: Phone;
    marks: Marks;
    onChange: (marks: Marks) => void;
}) {
    const own = getHalf(paketNumbers, phone);

    const tap = (index: number) => {
        const next = { ...marks };
        if (!marks[index]) next[index] = "gift";
        else if (marks[index] === "gift") next[index] = "empty";
        else delete next[index];
        onChange(next);
    };

    return (
        <div
            className="grid gap-1 w-full max-w-md mx-auto touch-manipulation select-none"
            style={{ gridTemplateColumns: `1.25rem repeat(${PAKET_WIDTH}, minmax(0, 1fr))` }}
        >
            <span />
            {columns.map((c) => <span key={c} className="text-center text-sm font-bold">{c}</span>)}
            {columns.map((_, row) => [
                <span key={`row-${row}`} className="flex items-center justify-center text-sm font-bold">{row + 1}</span>,
                ...columns.map((c, col) => {
                    const index = row * PAKET_WIDTH + col;
                    const name = `${c}${row + 1}`;
                    if (paketNumbers.some((n) => n.index === index)) {
                        const count = own.find((n) => n.index === index)?.count;
                        return (
                            <div
                                key={name}
                                aria-label={`${name}: ${count ?? "siffra på andra mobilen"}`}
                                className={`aspect-square rounded-lg flex items-center justify-center font-black border ${count === undefined
                                    ? "bg-gray-200 text-gray-500 text-xl border-gray-300"
                                    : "bg-white text-primary text-3xl border-primary/40"}`}
                            >
                                {count ?? "?"}
                            </div>
                        );
                    }
                    const mark = marks[index];
                    return (
                        <button
                            key={name}
                            onClick={() => tap(index)}
                            aria-label={`${name}: ${mark === "gift" ? "paket" : mark === "empty" ? "inget paket" : "snö"}`}
                            className={`aspect-square rounded-lg flex items-center justify-center text-3xl font-bold text-gray-500 border border-sky-300 ${mark === "empty" ? "bg-sky-50" : "bg-sky-200"}`}
                        >
                            {mark === "gift" ? "🎁" : mark === "empty" ? "✕" : ""}
                        </button>
                    );
                }),
            ])}
        </div>
    );
}

const countGifts = (marks: Marks) => Object.values(marks).filter((m) => m === "gift").length;

export default function Paketjakten(check: CheckProps) {
    const [marks, setMarks] = useStoredState<Marks>("board_1", {});
    const gifts = countGifts(marks);

    return (
        <div className="space-y-4">
            <p className="text-center text-lg font-bold">🎁 {gifts} av {paketPresents.length} paket markerade</p>
            <PaketGrid phone="main" marks={marks} onChange={setMarks} />
            <CheckButton
                {...check}
                ready={gifts === paketPresents.length}
                hint={`Markera exakt ${paketPresents.length} paket först.`}
                isCorrect={() => paketPresents.every((i) => marks[i] === "gift")}
            />
        </div>
    );
}

export function PaketSecondHalf() {
    const [marks, setMarks] = useStoredState<Marks>("second_board_1", {});
    return (
        <div className="space-y-4">
            <PaketGrid phone="second" marks={marks} onChange={setMarks} />
            <p className="text-sm text-center">
                Totalt finns {paketPresents.length} paket. Markeringarna syns bara på den här mobilen, så berätta för de andra vad ni kommer fram till.
            </p>
        </div>
    );
}
