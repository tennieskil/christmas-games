"use client";

import { useState } from "react";
import { usePersistentState } from "@/hooks/usePersistentState";

export default function TeamSetup({ onStart }: { onStart: (teams: string[]) => void }) {
    const [names, setNames] = usePersistentState<string[]>("party_teams", ["", ""]);
    const [error, setError] = useState("");

    const start = () => {
        const teams = names.map((n) => n.trim()).filter(Boolean);
        if (teams.length < 2) return setError("Skriv namn på minst två lag.");
        if (new Set(teams.map((t) => t.toLowerCase())).size < teams.length) return setError("Lagen måste ha olika namn.");
        onStart(teams);
    };

    return (
        <div className="glass-card p-6 space-y-3">
            <p className="font-bold">Vilka lag spelar?</p>
            <p className="text-sm opacity-70">Använd samma lagnamn som i pusslen, så räknas allt ihop i topplistan.</p>
            {names.map((name, i) => (
                <input
                    key={i}
                    value={name}
                    maxLength={30}
                    aria-label={`Lag ${i + 1}`}
                    placeholder={`Lag ${i + 1}`}
                    onChange={(e) => setNames(names.map((n, j) => (j === i ? e.target.value : n)))}
                    className="w-full p-3 rounded-xl border-2 border-primary/20 bg-white/50 dark:bg-white/10 text-center text-xl outline-none focus:border-primary"
                />
            ))}
            {names.length < 4 && (
                <button onClick={() => setNames([...names, ""])} className="text-primary font-bold p-2">
                    + Lägg till lag
                </button>
            )}
            {error && <p role="alert" className="text-primary font-bold">{error}</p>}
            <button onClick={start} className="btn-primary w-full text-2xl py-5">Starta spelet</button>
        </div>
    );
}
