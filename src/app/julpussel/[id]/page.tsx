"use client";

import { use, useEffect, useState } from "react";
import { notFound, useRouter } from "next/navigation";
import Link from "next/link";
import confetti from "canvas-confetti";
import { JulpusselGame, julpusselGames } from "@/data/julpussel";
import { useGameState } from "@/hooks/useGameState";
import { JULPUSSEL_PREFIX, useStoredState } from "@/hooks/useStoredState";
import { supabase } from "@/lib/supabase";
import Rules from "@/components/julpussel/Rules";
import Paketjakten from "@/components/julpussel/Paketjakten";
import Kodlas from "@/components/julpussel/Kodlas";
import Klappar from "@/components/julpussel/Klappar";

const LOCKOUT_SECONDS = 30;
const boards = [Paketjakten, Kodlas, Klappar];

interface Progress {
    startedAt: number;
    lockedUntil: number;
    result?: {
        /** Row id, so that sending the same result twice can't create two rows */
        id?: string;
        completedAt: string;
        seconds: number;
        isSaved: boolean;
    };
}

const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, "0")}`;

export default function JulpusselPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const game = julpusselGames.find((g) => String(g.id) === id);
    const { isUnlocked, isLoaded, markSolved } = useGameState("julpussel");
    const isLocked = isLoaded && !!game && !isUnlocked(game.id);

    useEffect(() => {
        if (isLocked && game) router.replace(`/julpussel/${game.id - 1}`);
    }, [isLocked, game, router]);

    if (!game) notFound();
    if (!isLoaded || isLocked) return <div className="p-20 text-center text-2xl">🎄 Laddar...</div>;

    return (
        <TeamGate>
            {(teamName) => <Game key={game.id} game={game} teamName={teamName} onSolved={() => markSolved(game.id)} />}
        </TeamGate>
    );
}

function TeamGate({ children }: { children: (teamName: string) => React.ReactNode }) {
    const [teamName, setTeamName] = useStoredState("team", "");
    const [input, setInput] = useState("");
    if (teamName) return children(teamName);

    return (
        <div className="max-w-md mx-auto p-6 text-center">
            <form
                className="glass-card p-6 space-y-6"
                onSubmit={(e) => {
                    e.preventDefault();
                    setTeamName(input.trim());
                }}
            >
                <h1 className="text-3xl font-bold">Lagets huvudmobil</h1>
                <p>Varje lag använder <b>två mobiler</b>. På huvudmobilen går klockan, och där svarar ni.</p>
                <input
                    type="text"
                    aria-label="Lagnamn"
                    placeholder="Lagnamn, t.ex. Lag Rudolf"
                    maxLength={40}
                    className="w-full p-4 rounded-xl border-2 border-primary/20 bg-white text-gray-900 focus:border-primary outline-none text-center text-xl"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                />
                <button disabled={!input.trim()} className="btn-primary w-full disabled:opacity-50">Gå med i spelet</button>
                <p>Är det här lagets andra mobil?</p>
                <Link href="/julpussel/medhjalpare" className="btn-secondary block">Medhjälparmobil</Link>
            </form>
        </div>
    );
}

function resetPhone() {
    if (!window.confirm("Byta lag? Då börjar den här mobilen om från första pusslet.")) return;
    Object.keys(localStorage)
        .filter((key) => key.startsWith(JULPUSSEL_PREFIX) || key === "christmas_games_julpussel")
        .forEach((key) => localStorage.removeItem(key));
    // Sends the phone back to the first game, since the others are now locked
    window.location.reload();
}

function Game({ game, teamName, onSolved }: { game: JulpusselGame; teamName: string; onSolved: () => void }) {
    const [progress, setProgress] = useStoredState<Progress | null>(`progress_${game.id}`, null);
    const [now, setNow] = useState(() => Date.now());
    const [isSending, setIsSending] = useState(false);
    const Board = boards[game.id - 1];
    const result = progress?.result;
    const isPlaying = !!progress && !result;

    useEffect(() => {
        if (!isPlaying) return;
        const interval = setInterval(() => setNow(Date.now()), 250);
        return () => clearInterval(interval);
    }, [isPlaying]);

    const handleStart = () => {
        const startedAt = Date.now();
        setNow(startedAt);
        setProgress({ startedAt, lockedUntil: 0 });
        window.scrollTo(0, 0);
    };

    const send = async (finished: Progress) => {
        const r = finished.result;
        if (!r) return;
        setIsSending(true);
        try {
            const { error } = await supabase.from("puzzle_completions").insert([{
                id: r.id,
                team_name: teamName,
                puzzle_id: game.dbId,
                completed_at: r.completedAt,
                duration_seconds: r.seconds,
            }]);
            // 23505: an earlier attempt did get through
            if (error && error.code !== "23505") throw error;
            setProgress({ ...finished, result: { ...r, isSaved: true } });
        } catch (err) {
            console.error("Submission error:", err);
        } finally {
            setIsSending(false);
        }
    };

    const handleAnswer = (correct: boolean) => {
        if (!progress) return;
        const answeredAt = Date.now();
        setNow(answeredAt);
        if (!correct) {
            setProgress({ ...progress, lockedUntil: answeredAt + LOCKOUT_SECONDS * 1000 });
            return;
        }
        const finished: Progress = {
            ...progress,
            result: {
                id: crypto.randomUUID?.(),
                completedAt: new Date(answeredAt).toISOString(),
                seconds: Math.round((answeredAt - progress.startedAt) / 1000),
                isSaved: false,
            },
        };
        setProgress(finished);
        onSolved();
        window.scrollTo(0, 0);
        confetti({
            particleCount: 150,
            spread: 100,
            origin: { y: 0.6 },
            colors: ["#c41e3a", "#2d5a27", "#d4af37"],
        });
        send(finished);
    };

    const isLast = game.id === julpusselGames.length;

    return (
        <div className="max-w-xl mx-auto p-3 pb-12 space-y-4">
            <header className="glass-card p-4 flex justify-between items-center gap-3">
                <div>
                    <p className="text-sm">Pussel {game.id} av {julpusselGames.length}</p>
                    <h1 className="text-2xl font-bold leading-tight">{game.emoji} {game.title}</h1>
                    <p className="font-bold break-words">{teamName}</p>
                </div>
                {isPlaying && (
                    <div className="text-right shrink-0">
                        <p className="text-3xl font-mono font-bold" aria-label="Tid">
                            {formatTime(Math.max(0, Math.floor((now - progress.startedAt) / 1000)))}
                        </p>
                        <p className="text-sm">Startkod: <b className="text-base">{game.startCode}</b></p>
                    </div>
                )}
            </header>

            {!progress && (
                <>
                    <section className="glass-card p-5">
                        <h2 className="text-xl font-bold mb-3">Så funkar det</h2>
                        <Rules gameId={game.id} />
                    </section>
                    <section className="glass-card p-5 space-y-3">
                        <h2 className="text-xl font-bold">Innan ni startar</h2>
                        <p>Öppna samma sida på lagets andra mobil och tryck <b>Medhjälparmobil</b>.</p>
                        <p>När ni startar tiden visas en <b>startkod</b> här. Skriv in den på andra mobilen, så visas andra halvan av pusslet där. Dela upp er på mobilerna och prata med varandra, men visa inte skärmarna!</p>
                        <button
                            onClick={handleStart}
                            className="bg-black hover:bg-gray-800 text-white text-2xl py-6 shadow-2xl active:scale-95 w-full rounded-2xl font-black transition-all border-4 border-white/20"
                        >
                            ⏱️ Starta tiden
                        </button>
                    </section>
                </>
            )}

            {isPlaying && (
                <>
                    <details className="glass-card p-4">
                        <summary className="font-bold cursor-pointer">Regler</summary>
                        <div className="mt-3"><Rules gameId={game.id} /></div>
                    </details>
                    <section className="glass-card p-3">
                        <Board
                            lockLeft={Math.max(0, Math.ceil((progress.lockedUntil - now) / 1000))}
                            onAnswer={handleAnswer}
                        />
                    </section>
                    <p className="glass-card p-3 text-center text-sm">
                        Strular andra mobilen?{" "}
                        <a href="/julpussel/medhjalpare" target="_blank" className="underline">Öppna andra halvan här</a>
                    </p>
                </>
            )}

            {result && (
                <section className="glass-card p-6 text-center space-y-5">
                    <p className="text-6xl">🏆</p>
                    <h2 className="text-3xl font-bold">{isLast ? "Ni har löst alla tre!" : "Rätt svar!"}</h2>
                    <p className="text-5xl font-mono font-black">{formatTime(result.seconds)}</p>
                    {result.isSaved ? (
                        <p>Tiden är sparad på topplistan.</p>
                    ) : isSending ? (
                        <p>Sparar tiden...</p>
                    ) : (
                        <div className="space-y-2">
                            <p className="font-bold">Tiden kunde inte sparas. Kolla nätet och försök igen.</p>
                            <button onClick={() => send(progress)} className="btn-secondary">Spara tiden igen</button>
                        </div>
                    )}
                    {isLast ? (
                        <Link href="/leaderboard" className="btn-primary block">Se topplistan</Link>
                    ) : (
                        <Link href={`/julpussel/${game.id + 1}`} className="btn-primary block">Nästa pussel →</Link>
                    )}
                </section>
            )}

            {!isPlaying && (
                <button onClick={resetPhone} className="glass-card block mx-auto text-sm underline px-5 py-3">Byt lag på den här mobilen</button>
            )}
        </div>
    );
}
