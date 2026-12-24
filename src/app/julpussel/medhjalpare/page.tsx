"use client";

import { useState } from "react";
import Link from "next/link";
import { julpusselGames } from "@/data/julpussel";
import { useIsClient, useStoredState } from "@/hooks/useStoredState";
import Rules from "@/components/julpussel/Rules";
import { PaketSecondHalf } from "@/components/julpussel/Paketjakten";
import { KodHalf } from "@/components/julpussel/Kodlas";
import { KlappHalf } from "@/components/julpussel/Klappar";

const halves = [
    <PaketSecondHalf key={1} />,
    <KodHalf key={2} phone="second" />,
    <KlappHalf key={3} phone="second" />,
];

function findByCode(code: string) {
    return julpusselGames.find((g) => g.startCode === code.trim().toUpperCase());
}

export default function MedhjalparePage() {
    const isClient = useIsClient();
    if (!isClient) return <div className="p-20 text-center text-2xl">🎄 Laddar...</div>;
    return <Helper />;
}

function Helper() {
    const [code, setCode] = useStoredState("second_code", "");
    const [input, setInput] = useState("");
    const [isWrong, setIsWrong] = useState(false);
    const game = findByCode(code);

    if (!game) {
        return (
            <div className="max-w-md mx-auto p-6 text-center">
                <form
                    className="glass-card p-6 space-y-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        const isValid = !!findByCode(input);
                        setIsWrong(!isValid);
                        if (isValid) {
                            setCode(input);
                            setInput("");
                        }
                    }}
                >
                    <h1 className="text-3xl font-bold">Medhjälparmobil</h1>
                    <p>Skriv startkoden som visas på lagets huvudmobil när tiden har startat. Varje pussel har en egen kod.</p>
                    <input
                        type="text"
                        aria-label="Startkod"
                        placeholder="Startkod"
                        autoCapitalize="characters"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck={false}
                        className="w-full p-4 rounded-xl border-2 border-primary/20 bg-white text-gray-900 focus:border-primary outline-none text-center text-2xl uppercase"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                    />
                    {isWrong && <p role="alert" className="font-bold">Den koden finns inte. Kolla stavningen på huvudmobilen.</p>}
                    <button className="btn-primary w-full">Visa vår halva</button>
                </form>
                <Link href="/" className="glass-card inline-block mt-6 text-sm underline px-5 py-3">Till startsidan</Link>
            </div>
        );
    }

    return (
        <div className="max-w-xl mx-auto p-3 pb-12 space-y-4">
            <header className="glass-card p-4">
                <p className="text-sm">Medhjälparmobil</p>
                <h1 className="text-2xl font-bold">{game.emoji} {game.title}</h1>
            </header>

            <section className="glass-card p-3 space-y-3">
                <h2 className="font-bold">Er halva av pusslet. Svaret skrivs in på huvudmobilen.</h2>
                {halves[game.id - 1]}
            </section>

            <details className="glass-card p-4">
                <summary className="font-bold cursor-pointer">Regler</summary>
                <div className="mt-3"><Rules gameId={game.id} /></div>
            </details>

            <button onClick={() => setCode("")} className="btn-primary w-full">Skriv kod till nästa pussel</button>
        </div>
    );
}
