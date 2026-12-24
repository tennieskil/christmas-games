"use client";

import { useState } from "react";
import Link from "next/link";
import PartyResult from "@/components/PartyResult";
import TeamSetup from "@/components/TeamSetup";
import { situations } from "@/data/tomteskalan";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useWakeLock } from "@/hooks/useWakeLock";
import { shuffle, TOMTESKALAN_ID } from "@/lib/party";

const initialState = {
    phase: "setup" as "setup" | "ready" | "secret" | "perform" | "guess" | "reveal" | "done",
    teams: [] as string[],
    scores: [] as number[],
    deck: [] as typeof situations,
    round: 0,
    /** Whose turn it is with the phone, or how many numbers have been revealed */
    step: 0,
    /** Each team's performer has one secret number, 1-10 */
    numbers: [] as number[],
    /** Each team's locked answer: performers from lowest to highest */
    guesses: [] as number[][],
    saved: false,
};

export default function Tomteskalan() {
    const [game, setGame] = usePersistentState("tomteskalan", initialState);
    // Not saved, so a reload never shows a secret to the wrong person
    const [open, setOpen] = useState(false);
    const [picked, setPicked] = useState<number[]>([]);
    const { phase, teams, step, numbers } = game;
    const situation = game.deck[game.round % game.deck.length];
    const isLast = step === teams.length - 1;

    useWakeLock(phase !== "setup" && phase !== "done");

    // A new team goes first every round
    const performers = teams.map((_, i) => (i + game.round) % teams.length);
    const answer = teams.map((_, i) => i).sort((a, b) => numbers[a] - numbers[b]);
    const results = game.guesses.map((guess) => {
        const right = guess.filter((team, i) => team === answer[i]).length;
        return { right, points: right === teams.length ? right + 2 : right };
    });

    const hideNumber = () => {
        setOpen(false);
        setGame({ ...game, phase: isLast ? "perform" : "secret", step: isLast ? 0 : step + 1 });
    };

    const lockGuess = () => {
        setOpen(false);
        setPicked([]);
        setGame({ ...game, phase: isLast ? "reveal" : "guess", step: isLast ? 0 : step + 1, guesses: [...game.guesses, picked] });
    };

    const scale = situation && (
        <div className="kort p-6 space-y-4">
            <h2 className="font-sans text-3xl font-black">{situation.text}</h2>
            <p className="flex justify-between gap-6 text-left">
                <span><b className="block text-3xl text-secondary">1</b>{situation.low}</span>
                <span className="text-right"><b className="block text-3xl text-primary">10</b>{situation.high}</span>
            </p>
        </div>
    );

    return (
        <div className="min-h-[90dvh] flex flex-col items-center justify-center p-4 text-center">
            {phase === "setup" && (
                <div className="max-w-md w-full space-y-8">
                    <h1 className="text-6xl md:text-7xl font-bold">Tomteskalan</h1>
                    <p className="text-xl">Alla spelar upp samma situation, men olika starkt. Vem är en etta och vem är en tia?</p>
                    <ol className="julkort mt-10 p-6 space-y-4 text-left">
                        <li>🙋 Varje lag skickar fram <b>en spelare</b>, som får ett hemligt nummer mellan 1 och 10. Ingen får samma.</li>
                        <li>🎭 Spelarna spelar upp situationen en i taget, så starkt som numret säger. Säg inga siffror!</li>
                        <li>🤫 Lagen gissar i vilken ordning spelarna ska stå, från lägst till högst. Den som spelade får inte hjälpa till.</li>
                        <li>⭐ 1 poäng för varje spelare på rätt plats och 2 extra om hela ordningen stämmer.</li>
                    </ol>
                    <p className="font-bold">Kör 6 rundor. Med tre i laget får alla spela två gånger.</p>
                    <TeamSetup onStart={(names) => setGame({ ...initialState, phase: "ready", teams: names, scores: names.map(() => 0), deck: shuffle(situations) })} />
                    <Link href="/" className="inline-block opacity-70 p-2">← Tillbaka till menyn</Link>
                </div>
            )}

            {phase === "ready" && (
                <div className="max-w-md w-full space-y-8">
                    <h1 className="text-6xl font-bold">Runda {game.round + 1}</h1>
                    <p className="text-xl">Varje lag skickar fram en spelare. Byt spelare varje runda.</p>
                    <button
                        onClick={() => setGame({ ...game, phase: "secret", step: 0, guesses: [], numbers: shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, teams.length) })}
                        className="btn-primary w-full text-3xl py-6"
                    >
                        Dela ut nummer
                    </button>
                    <ul className="kort p-4 divide-y divide-primary/10">
                        {teams.map((t, i) => (
                            <li key={t} className="flex justify-between gap-4 p-2 font-bold">
                                <span className="break-words min-w-0 text-left">{t}</span>
                                <span className="shrink-0">{game.scores[i]} p</span>
                            </li>
                        ))}
                    </ul>
                    {game.round > 0 && (
                        <button onClick={() => setGame({ ...game, phase: "done" })} className="btn-secondary w-full">Avsluta och visa resultat</button>
                    )}
                    <button onClick={() => { if (confirm("Vill ni avbryta spelet? Poängen försvinner.")) setGame(initialState); }} className="opacity-70 p-2">
                        Avbryt spelet
                    </button>
                </div>
            )}

            {phase === "secret" && (
                <div className="max-w-md w-full space-y-8">
                    <p>Ge mobilen till spelaren från</p>
                    <h1 className="font-sans text-4xl font-black break-words">{teams[step]}</h1>
                    {open ? (
                        <>
                            <div>
                                <p className="font-bold">Ditt hemliga nummer</p>
                                <p className="text-[9rem] leading-none font-black text-accent">{numbers[step]}</p>
                            </div>
                            {scale}
                            <button onClick={hideNumber} className="btn-primary w-full text-2xl py-5">
                                {isLast ? "Dölj och börja spela" : "Dölj och skicka vidare"}
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="text-8xl">🤫</div>
                            <p className="text-xl">Se till att ingen annan ser skärmen.</p>
                            <button onClick={() => setOpen(true)} className="btn-primary w-full text-2xl py-5">Visa mitt nummer</button>
                        </>
                    )}
                </div>
            )}

            {phase === "perform" && (
                <div className="max-w-md w-full space-y-8">
                    <h1 className="text-6xl font-bold">Spela upp!</h1>
                    {scale}
                    <div>
                        <p className="font-bold">En i taget, i den här ordningen:</p>
                        <ol className="mt-3 space-y-1 text-2xl font-black">
                            {performers.map((t, i) => <li key={t} className="break-words">{i + 1}. {teams[t]}</li>)}
                        </ol>
                    </div>
                    <button onClick={() => setGame({ ...game, phase: "guess", step: 0 })} className="btn-primary w-full text-2xl py-5">Alla har spelat</button>
                    <button onClick={() => setGame({ ...game, phase: "secret", step: 0 })} className="opacity-70 p-2">Glömt numret? Visa dem igen</button>
                </div>
            )}

            {phase === "guess" && (
                <div className="max-w-md w-full space-y-8">
                    <p>{open ? "Nu gissar" : "Ge mobilen till"}</p>
                    <h1 className="font-sans text-4xl font-black break-words">{teams[step]}</h1>
                    {open ? (
                        <>
                            {scale}
                            <p className="text-xl font-bold">Tryck på spelarna från lägst till högst</p>
                            <div className="space-y-5">
                                {performers.map((t) => {
                                    const place = picked.indexOf(t);
                                    return (
                                        <button
                                            key={t}
                                            aria-pressed={place >= 0}
                                            onClick={() => setPicked(place >= 0 ? picked.filter((p) => p !== t) : [...picked, t])}
                                            className="kort w-full p-4 flex items-center gap-4 text-left text-xl font-bold"
                                        >
                                            <span className={`size-10 shrink-0 rounded-full flex items-center justify-center ${place >= 0 ? "bg-secondary text-foreground" : "border-2 border-ink/40"}`}>
                                                {place >= 0 ? place + 1 : ""}
                                            </span>
                                            <span className="min-w-0 break-words">{teams[t]}</span>
                                        </button>
                                    );
                                })}
                            </div>
                            <button onClick={lockGuess} disabled={picked.length < teams.length} className="btn-primary w-full text-2xl py-5 disabled:opacity-50">
                                Lås svaret
                            </button>
                        </>
                    ) : (
                        <>
                            <p className="text-xl">Viska, så att de andra lagen inte hör. Den som spelade får inte hjälpa till.</p>
                            <button onClick={() => setOpen(true)} className="btn-primary w-full text-2xl py-5">Gissa ordningen</button>
                        </>
                    )}
                </div>
            )}

            {phase === "reveal" && (
                <div className="max-w-md w-full space-y-8">
                    <h1 className="text-6xl font-bold">Rätt ordning</h1>
                    <p className="text-xl">{situation.text}</p>
                    <ol className="space-y-5" aria-live="polite">
                        {answer.map((t, i) => (
                            <li key={t} className="kort p-4 flex items-center gap-4 text-left text-xl font-bold">
                                <span className="w-10 shrink-0 text-center text-4xl font-black text-primary">{i < step ? numbers[t] : "?"}</span>
                                <span className="min-w-0 break-words">{i < step ? teams[t] : "🎁"}</span>
                            </li>
                        ))}
                    </ol>
                    {step < teams.length ? (
                        <button onClick={() => setGame({ ...game, step: step + 1 })} className="btn-primary w-full text-2xl py-5">
                            {step === 0 ? "Visa den lägsta" : "Visa nästa"}
                        </button>
                    ) : (
                        <>
                            <ul className="kort p-4 divide-y divide-primary/10">
                                {teams.map((t, i) => (
                                    <li key={t} className="flex justify-between gap-4 p-2 font-bold">
                                        <span className="break-words min-w-0 text-left">{t}</span>
                                        <span className="shrink-0">{results[i].right} rätt, +{results[i].points} p</span>
                                    </li>
                                ))}
                            </ul>
                            <button
                                onClick={() => setGame({ ...game, phase: "ready", round: game.round + 1, scores: game.scores.map((s, i) => s + results[i].points) })}
                                className="btn-primary w-full text-2xl py-5"
                            >
                                Räkna poängen
                            </button>
                        </>
                    )}
                </div>
            )}

            {phase === "done" && (
                <PartyResult
                    gameId={TOMTESKALAN_ID} teams={teams} scores={game.scores} unit="p" saved={game.saved}
                    onSaved={() => setGame((g) => ({ ...g, saved: true }))}
                    onNewGame={() => setGame(initialState)}
                />
            )}
        </div>
    );
}
