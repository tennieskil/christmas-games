"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PartyResult from "@/components/PartyResult";
import TeamSetup from "@/components/TeamSetup";
import { foreheadWords } from "@/data/forehead-words";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useWakeLock } from "@/hooks/useWakeLock";
import { TRE_RUNDOR_ID } from "@/lib/party";
import { confirmTurn, initialState, markCorrect, newGame, skipWord, TURN_SECONDS, WORD_COUNT } from "@/lib/tre-rundor";

const rounds = [
    { icon: "🗣️", title: "Förklara fritt", text: "Säg vad du vill, men inte själva ordet eller delar av det.", example: "”Man bygger den i trädgården”" },
    { icon: "☝️", title: "Bara ett ord", text: "Säg ett enda ord som ledtråd. Orden är samma som förut!", example: "”Morot!”" },
    { icon: "🎭", title: "Charader", text: "Visa ordet med kroppen, utan ord och ljud. Fortfarande samma ord!", example: "Rulla stora bollar och sätt dit en näsa" },
];

export default function TreRundor() {
    const [game, setGame] = usePersistentState("tre_rundor", initialState);
    const [now, setNow] = useState(() => Date.now());
    const [rejected, setRejected] = useState<string[]>([]);
    const { phase, endsAt } = game;
    const round = rounds[game.round];

    useWakeLock(phase === "turn");

    useEffect(() => {
        if (phase !== "turn") return;
        const timer = setInterval(() => {
            setNow(Date.now());
            if (Date.now() >= endsAt) setGame((g) => (g.phase === "turn" ? { ...g, phase: "review" } : g));
        }, 200);
        return () => clearInterval(timer);
    }, [phase, endsAt, setGame]);

    const startTurn = () => {
        setRejected([]);
        setNow(Date.now());
        setGame({ ...game, phase: "turn", endsAt: Date.now() + TURN_SECONDS * 1000 });
    };

    const toggle = (word: string) =>
        setRejected(rejected.includes(word) ? rejected.filter((w) => w !== word) : [...rejected, word]);

    if (phase === "turn") {
        return (
            <div className="min-h-[90dvh] flex flex-col p-4 select-none touch-manipulation">
                <div className="flex justify-between items-start gap-4 font-bold">
                    <div className="min-w-0">
                        <p className="break-words">{game.teams[game.team]}</p>
                        <p className="opacity-70">{round.icon} {round.title}</p>
                    </div>
                    <p className="text-6xl font-black font-mono text-accent">{Math.max(0, Math.ceil((endsAt - now) / 1000))}</p>
                </div>
                <h1 className="font-sans flex-1 flex items-center justify-center text-center text-[min(3rem,11.5vw)] md:text-8xl font-black break-words hyphens-auto" lang="sv">
                    {game.pool[0]}
                </h1>
                <div className="grid grid-cols-3 gap-4 pb-4">
                    <button onClick={() => setGame(skipWord)} className="kort py-8 text-lg font-bold">Hoppa över</button>
                    <button onClick={() => setGame(markCorrect)} className="col-span-2 btn-secondary py-8 text-4xl">
                        Rätt!
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-[90dvh] flex flex-col items-center justify-center p-4">
            {phase === "setup" && (
                <div className="text-center max-w-md w-full space-y-8">
                    <h1 className="text-6xl md:text-7xl font-bold">Tre rundor</h1>
                    <p className="text-xl">Få ditt lag att gissa ordet på skärmen. När alla {WORD_COUNT} ord är gissade kommer samma ord tillbaka i nästa runda, men då är det svårare att ge ledtrådar. Lyssna noga, även när det andra laget spelar!</p>
                    <ol className="julkort mt-10 p-6 space-y-4 text-left">
                        <li className="font-bold">Så kan ledtrådarna till Snögubbe vara i varje runda:</li>
                        {rounds.map((r) => (
                            <li key={r.title} className="flex items-center gap-4">
                                <span className="text-4xl">{r.icon}</span>
                                <div><p className="font-bold">{r.title}</p><p className="text-sm opacity-70">{r.text}</p><p className="text-sm italic">{r.example}</p></div>
                            </li>
                        ))}
                    </ol>
                    <p>En i laget håller mobilen och ger ledtrådar i {TURN_SECONDS} sekunder. Resten av laget gissar. Varje ord ger 1 poäng.</p>
                    <TeamSetup onStart={(teams) => setGame(newGame(teams, foreheadWords))} />
                    <Link href="/" className="inline-block opacity-70 p-2">← Tillbaka till menyn</Link>
                </div>
            )}

            {phase === "ready" && (
                <div className="text-center max-w-md w-full space-y-8">
                    <div className="kort p-6">
                        <p className="font-bold opacity-70">Runda {game.round + 1} av 3</p>
                        <p className="text-6xl my-2">{round.icon}</p>
                        <h1 className="text-5xl font-bold text-primary">{round.title}</h1>
                        <p className="mt-2">{round.text}</p>
                        <p className="mt-2 text-sm opacity-70">{game.pool.length} ord kvar i rundan</p>
                    </div>
                    <div>
                        <p>Ge mobilen till</p>
                        <p className="text-4xl font-black break-words">{game.teams[game.team]}</p>
                        <p className="text-sm opacity-70">Byt vem som ger ledtrådar varje gång.</p>
                    </div>
                    <button onClick={startTurn} className="btn-primary w-full text-3xl py-6">Starta tiden</button>
                    <ul className="flex flex-wrap justify-center gap-x-6 gap-y-1 font-bold">
                        {game.teams.map((t, i) => <li key={t}>{t}: {game.scores[i]}</li>)}
                    </ul>
                    <button onClick={() => { if (confirm("Vill ni avbryta spelet? Poängen försvinner.")) setGame(initialState); }} className="opacity-70 p-2">
                        Avbryt spelet
                    </button>
                </div>
            )}

            {phase === "review" && (
                <div className="text-center max-w-md w-full space-y-8">
                    <h1 className="text-5xl font-bold">{game.pool.length === 0 ? "Alla ord är klara!" : "Tiden är ute!"}</h1>
                    {game.guessed.length > 0 ? (
                        <>
                            <p>Blev något fel? Tryck på ordet för att ta bort det.</p>
                            <ul className="space-y-5">
                                {game.guessed.map((word) => (
                                    <li key={word}>
                                        <button
                                            aria-pressed={!rejected.includes(word)}
                                            onClick={() => toggle(word)}
                                            className={`kort w-full p-3 text-xl font-bold ${rejected.includes(word) ? "line-through opacity-50" : ""}`}
                                        >
                                            {rejected.includes(word) ? "✗" : "✓"} {word}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </>
                    ) : <p className="text-xl">Inga ord den här gången.</p>}
                    <button onClick={() => { setGame(confirmTurn(game, rejected)); setRejected([]); }} className="btn-primary w-full text-2xl py-5">
                        Räkna {game.guessed.length - rejected.length} poäng
                    </button>
                </div>
            )}

            {phase === "done" && (
                <PartyResult
                    gameId={TRE_RUNDOR_ID} teams={game.teams} scores={game.scores} unit="ord" saved={game.saved}
                    onSaved={() => setGame((g) => ({ ...g, saved: true }))}
                    onNewGame={() => setGame(initialState)}
                />
            )}
        </div>
    );
}
