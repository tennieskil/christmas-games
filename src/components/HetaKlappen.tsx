"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import PartyResult from "@/components/PartyResult";
import TeamSetup from "@/components/TeamSetup";
import { categories } from "@/data/heta-klappen";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useWakeLock } from "@/hooks/useWakeLock";
import { HETA_KLAPPEN_ID, shuffle } from "@/lib/party";

const MIN_SECONDS = 20;
const MAX_SECONDS = 50;

const initialState = {
    phase: "setup" as "setup" | "ready" | "ticking" | "boom" | "done",
    teams: [] as string[],
    scores: [] as number[],
    deck: [] as string[],
    round: 0,
    endsAt: 0,
    saved: false,
};

function beep(audio: AudioContext | null, frequency: number, seconds: number, type: OscillatorType) {
    if (!audio || audio.state !== "running") return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.4, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + seconds);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + seconds);
}

export default function HetaKlappen() {
    const [game, setGame] = usePersistentState("heta_klappen", initialState);
    const audio = useRef<AudioContext | null>(null);
    const { phase, endsAt } = game;
    const category = game.deck[game.round % game.deck.length];

    useWakeLock(phase === "ticking");

    useEffect(() => {
        if (phase !== "ticking") return;
        const timer = setInterval(() => {
            if (Date.now() < endsAt) return beep(audio.current, 900, 0.05, "square");
            beep(audio.current, 90, 1.2, "sawtooth");
            navigator.vibrate?.(800);
            setGame((g) => (g.phase === "ticking" ? { ...g, phase: "boom" } : g));
        }, 500);
        return () => clearInterval(timer);
    }, [phase, endsAt, setGame]);

    // Browsers only allow sound after a tap, also after a reload mid-round
    const enableSound = () => {
        audio.current ??= new AudioContext();
        audio.current.resume();
    };

    const startRound = () => {
        enableSound();
        const seconds = MIN_SECONDS + Math.random() * (MAX_SECONDS - MIN_SECONDS);
        setGame({ ...game, phase: "ticking", endsAt: Date.now() + seconds * 1000 });
    };

    const burn = (team: number) =>
        setGame({ ...game, phase: "ready", round: game.round + 1, scores: game.scores.map((s, i) => (i === team ? s + 1 : s)) });

    return (
        <div
            onClick={phase === "ticking" ? enableSound : undefined}
            className={`min-h-[90dvh] flex flex-col items-center justify-center p-4 text-center ${phase === "boom" ? "-mt-4 md:-mt-8 min-h-dvh bg-primary" : ""}`}
        >
            {phase === "setup" && (
                <div className="max-w-md w-full space-y-8">
                    <h1 className="text-6xl md:text-7xl font-bold">Heta klappen</h1>
                    <p className="text-xl">Klappen tickar! Säg något som passar kategorin och skicka mobilen vidare innan det smäller.</p>
                    <ul className="julkort mt-10 p-6 space-y-4 text-left">
                        <li>🪑 Sitt i ring så att lagen sitter <b>varannan</b>.</li>
                        <li>🎁 Säg en sak i kategorin och skicka sedan mobilen till vänster. Ingen får säga samma sak två gånger.</li>
                        <li>💥 Laget som håller mobilen när det smäller får en smäll.</li>
                        <li>🏆 Kör runt 10 rundor. Minst antal smällar vinner!</li>
                    </ul>
                    <p className="font-bold">🔊 Slå på ljudet på mobilen</p>
                    <TeamSetup onStart={(teams) => setGame({ ...initialState, phase: "ready", teams, scores: teams.map(() => 0), deck: shuffle(categories) })} />
                    <Link href="/" className="inline-block opacity-70 p-2">← Tillbaka till menyn</Link>
                </div>
            )}

            {phase === "ready" && (
                <div className="max-w-md w-full space-y-8">
                    <p className="font-bold opacity-70">Runda {game.round + 1}</p>
                    <div className="text-8xl">🎁</div>
                    <p className="text-xl">{game.round === 0 ? "Vem som helst kan börja." : "Den som höll klappen börjar."} Kategorin visas när ni startar.</p>
                    <button onClick={startRound} className="btn-primary w-full text-3xl py-6">Tänd klappen</button>
                    <ul className="kort p-4 divide-y divide-primary/10">
                        {game.teams.map((t, i) => (
                            <li key={t} className="flex justify-between gap-4 p-2 font-bold">
                                <span className="break-words min-w-0 text-left">{t}</span>
                                <span className="shrink-0">{game.scores[i]} 💥</span>
                            </li>
                        ))}
                    </ul>
                    {game.round > 0 && (
                        <button onClick={() => setGame({ ...game, phase: "done" })} className="btn-secondary w-full">Avsluta och visa resultat</button>
                    )}
                    <button onClick={() => { if (confirm("Vill ni avbryta spelet? Resultatet försvinner.")) setGame(initialState); }} className="opacity-70 p-2">
                        Avbryt spelet
                    </button>
                </div>
            )}

            {phase === "ticking" && (
                <div className="space-y-10 select-none">
                    <div className="text-9xl animate-bounce">🎁</div>
                    <h1 className="font-sans text-5xl md:text-8xl font-black break-words">{category}</h1>
                    <p className="text-xl font-bold opacity-70">Säg en sak och skicka vidare!</p>
                </div>
            )}

            {phase === "boom" && (
                <div className="max-w-md w-full space-y-8">
                    <div className="text-9xl">💥</div>
                    <h1 className="text-8xl font-bold">PANG!</h1>
                    <p className="text-xl font-bold">Vilket lag höll klappen?</p>
                    {game.teams.map((t, i) => (
                        <button key={t} onClick={() => burn(i)} className="block w-full rounded-lg bg-foreground text-ink p-5 text-2xl font-black break-words active:scale-95">
                            {t}
                        </button>
                    ))}
                </div>
            )}

            {phase === "done" && (
                <PartyResult
                    gameId={HETA_KLAPPEN_ID} teams={game.teams} scores={game.scores} fewestWins unit="💥" saved={game.saved}
                    onSaved={() => setGame((g) => ({ ...g, saved: true }))}
                    onNewGame={() => setGame(initialState)}
                />
            )}
        </div>
    );
}
