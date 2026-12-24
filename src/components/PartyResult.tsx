"use client";

import { useState } from "react";
import Link from "next/link";
import { saveScores } from "@/lib/party";

interface Props {
    gameId: number;
    teams: string[];
    scores: number[];
    fewestWins?: boolean;
    unit: string;
    saved: boolean;
    onSaved: () => void;
    onNewGame: () => void;
}

export default function PartyResult({ gameId, teams, scores, fewestWins, unit, saved, onSaved, onNewGame }: Props) {
    const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
    const best = fewestWins ? Math.min(...scores) : Math.max(...scores);
    const order = teams.map((_, i) => i).sort((a, b) => (fewestWins ? scores[a] - scores[b] : scores[b] - scores[a]));

    const save = async () => {
        setStatus("saving");
        try {
            await saveScores(gameId, teams, scores);
            setStatus("idle");
            onSaved();
        } catch (e) {
            console.error("Failed to save scores:", e);
            setStatus("error");
        }
    };

    return (
        <div className="text-center space-y-6 w-full max-w-md">
            <div className="text-7xl">🏆</div>
            <h1 className="text-5xl font-black text-primary">Slutresultat</h1>
            <ol className="glass-card p-4 divide-y divide-primary/10">
                {order.map((i) => (
                    <li key={i} className="flex justify-between gap-4 p-3 text-xl font-bold">
                        <span className="break-words min-w-0 text-left">{scores[i] === best ? "🥇 " : ""}{teams[i]}</span>
                        <span className="shrink-0">{scores[i]} {unit}</span>
                    </li>
                ))}
            </ol>
            {saved ? (
                <p className="text-xl font-bold text-secondary">Sparat i topplistan ✓</p>
            ) : (
                <button onClick={save} disabled={status === "saving"} className="btn-primary w-full text-2xl py-5">
                    {status === "saving" ? "Sparar..." : "Spara i topplistan"}
                </button>
            )}
            {status === "error" && (
                <p role="alert" className="text-primary font-bold">Det gick inte att spara. Kolla nätet och försök igen.</p>
            )}
            <div className="flex justify-center gap-6">
                <button
                    onClick={() => { if (saved || confirm("Resultatet är inte sparat. Starta en ny omgång ändå?")) onNewGame(); }}
                    className="font-bold p-3"
                >
                    Ny omgång
                </button>
                <Link href="/" className="p-3 opacity-70">Till menyn</Link>
            </div>
        </div>
    );
}
