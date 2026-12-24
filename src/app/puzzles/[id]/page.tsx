"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { matchstickPuzzles } from "@/data/puzzles";
import { useGameState } from "@/hooks/useGameState";
import { useState, useEffect } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { supabase } from "@/lib/supabase";
import DalaHorse from "@/components/DalaHorse";

export default function PuzzlePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const puzzleId = parseInt(id);
    const { isUnlocked, isLoaded, markSolved } = useGameState("puzzles");

    const [teamName, setTeamName] = useState("");
    const [hasStarted, setHasStarted] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [startTime, setStartTime] = useState<number | null>(null);
    const [elapsedTime, setElapsedTime] = useState(0);
    const [isDone, setIsDone] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const puzzle = matchstickPuzzles.find((p) => p.id === puzzleId);

    useEffect(() => {
        const storedName = localStorage.getItem("team_name");
        if (storedName) {
            setTeamName(storedName);
            setHasStarted(true);
        }
    }, []);

    useEffect(() => {
        if (isLoaded && !isUnlocked(puzzleId)) {
            router.push(`/puzzles/${Math.max(1, puzzleId - 1)}`);
        }
    }, [isLoaded, isUnlocked, puzzleId, router]);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isPlaying && !isDone) {
            interval = setInterval(() => {
                setElapsedTime((Date.now() - (startTime || Date.now())) / 1000);
            }, 100);
        }
        return () => clearInterval(interval);
    }, [isPlaying, isDone, startTime]);

    const handleStartGame = () => {
        setIsPlaying(true);
        setStartTime(Date.now());
    };

    if (!isLoaded || !puzzle) return <div className="p-20 text-center text-2xl"><DalaHorse className="size-20 mx-auto mb-4 animate-bounce" />Laddar...</div>;

    const handleStart = () => {
        if (teamName.trim()) {
            localStorage.setItem("team_name", teamName);
            setHasStarted(true);
        }
    };

    const handleDone = async () => {
        setIsSubmitting(true);
        try {
            // Record in Supabase
            if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
                await supabase
                    .from("puzzle_completions")
                    .insert([{
                        team_name: teamName,
                        puzzle_id: puzzleId,
                        completed_at: new Date().toISOString(),
                        duration_seconds: Math.round(elapsedTime)
                    }]);
            }

            setIsDone(true);
            markSolved(puzzleId);
            confetti({
                particleCount: 150,
                spread: 100,
                origin: { y: 0.6 },
                colors: ["#a62a1e", "#23573c", "#f6bd4f", "#fcf4e1"]
            });
        } catch (err) {
            console.error("Submission error:", err);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!hasStarted) {
        return (
            <div className="px-6"><div className="max-w-md mx-auto p-8 md:p-12 julkort text-center mt-20">
                <h1 className="text-5xl font-bold mb-6">Ange Lagnamn</h1>
                <input
                    type="text"
                    placeholder="Lag Rudolf..."
                    className="lagnamn mb-6"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                />
                <button onClick={handleStart} className="btn-primary w-full">Gå med i spelet</button>
            </div></div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto p-4 md:p-8 flex flex-col min-h-screen">
            <div className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-4xl md:text-6xl font-bold mb-1">Pussel #{puzzleId}</h1>
                    <p className="text-base md:text-lg text-accent font-medium">{puzzle.title}</p>
                </div>
                <div className="text-right">
                    <p className="text-sm">Lag</p>
                    <p className="text-lg md:text-xl font-bold text-accent">{teamName}</p>
                    {isPlaying && !isDone && (
                        <p className="text-2xl font-mono mt-1">
                            {Math.floor(elapsedTime / 60)}:{(Math.floor(elapsedTime) % 60).toString().padStart(2, '0')}
                        </p>
                    )}
                </div>
            </div>

            <div className="flex-1 flex flex-col gap-4 mb-8">
                <div className="julkort p-2 md:p-6 flex flex-col items-center flex-1 relative">
                    {!isPlaying && !isDone && (
                        <div className="absolute inset-0 z-10 julklapp flex flex-col items-center justify-center p-4">
                            <div className="-rotate-3 rounded-lg border-2 border-primary bg-foreground px-8 py-6 text-center shadow-xl">
                                <h2 className="text-6xl md:text-8xl font-bold leading-none">Pussel #{puzzleId}</h2>
                                <p className="mt-4 text-lg md:text-2xl font-bold">
                                    Tryck på knappen nedan för att starta
                                </p>
                            </div>
                        </div>
                    )}
                    <div className={!isPlaying && !isDone ? "opacity-0 invisible" : ""}>
                        <p className="text-xl md:text-2xl mb-2 md:mb-6 font-semibold text-center leading-tight px-2">{puzzle.problem}</p>
                        <div className="w-full flex-1 min-h-[50vh] md:min-h-[400px] relative rounded-xl overflow-hidden bg-white flex items-center justify-center">
                            <img
                                src={puzzle.problemImage}
                                alt="Matchstick Problem"
                                className="w-full h-full object-contain absolute inset-0 p-2"
                                onError={(e) => {
                                    // If image fails, show placeholder text
                                    e.currentTarget.style.display = 'none';
                                    (e.currentTarget.parentNode as HTMLElement).innerHTML = `<div class="p-12 text-ink/75 text-center italic">Utmaningsbild: ${puzzle.problemImage}<br/>(Vänligen ersätt med faktiska filen)</div>`;
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-col items-center gap-4 pb-8">
                {!isPlaying && !isDone ? (
                    <button
                        onClick={handleStartGame}
                        className="btn-primary text-3xl md:text-4xl px-6 py-8 w-full max-w-md"
                    >
                        ⏱️ Starta Tiden
                    </button>
                ) : !isDone ? (
                    <button
                        onClick={handleDone}
                        className="btn-primary text-2xl md:text-3xl px-12 md:px-20 py-6 md:py-8 w-full max-w-sm"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "Skickar..." : "KLART! 🔔"}
                    </button>
                ) : (
                    <div className="flex flex-col items-center gap-4 w-full">
                        <p className="text-xl md:text-2xl font-bold text-center">Klarmarkering registrerad!</p>
                        <p className="text-lg font-mono text-accent font-bold">
                            Tid: {Math.floor(elapsedTime / 60)}:{(Math.floor(elapsedTime) % 60).toString().padStart(2, '0')}
                        </p>
                        {puzzleId < matchstickPuzzles.length && (
                            <Link href={`/puzzles/${puzzleId + 1}`} className="btn-secondary w-full max-w-sm text-center py-4">Nästa Utmaning →</Link>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
