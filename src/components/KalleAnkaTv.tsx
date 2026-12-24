"use client";

import { useSyncExternalStore } from "react";

const subscribe = (tick: () => void) => {
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
};
const nowInSeconds = () => Math.floor(Date.now() / 1000);

/** Seconds until Kalle Anka starts (24 December, 15:00). Zero or less while the hour-long show is on. */
function secondsUntilKalle(now: number) {
    const year = new Date(now * 1000).getFullYear();
    const start = (y: number) => new Date(y, 11, 24, 15).getTime() / 1000;
    const left = start(year) - now;
    return left > -3600 ? left : start(year + 1) - now;
}

const pad = (n: number) => n.toString().padStart(2, "0");

export default function KalleAnkaTv() {
    const now = useSyncExternalStore(subscribe, nowInSeconds, () => null);
    const left = now === null ? null : secondsUntilKalle(now);

    let clock = "--:--:--";
    let days = 0;
    if (left !== null) {
        days = Math.max(0, Math.floor(left / 86400));
        clock = `${pad(Math.floor((left % 86400) / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;
    }
    const isOn = left !== null && left <= 0;

    return (
        <div className="flex flex-col items-center text-center">
            <svg aria-hidden viewBox="0 0 280 50" className="w-64 md:w-80 block">
                <path d="M140 50 92 6M140 50l48-44" stroke="#3b1712" strokeWidth="5" strokeLinecap="round" />
                <circle cx="92" cy="6" r="6" fill="#c92a1c" />
                <circle cx="188" cy="6" r="6" fill="#c92a1c" />
            </svg>
            <div className="w-72 md:w-88 rounded-2xl bg-[#7b4423] border-4 border-ink p-4 flex gap-3">
                <div className="flex-1 min-w-0 aspect-[4/3] rounded-[22%/18%] border-4 border-ink bg-[radial-gradient(circle,#2d6c9f,#0e2a4a)] text-foreground flex flex-col items-center justify-center">
                    {isOn ? (
                        <p className="font-display text-4xl font-bold leading-none">Tyst!<br />Det har börjat!</p>
                    ) : (
                        <>
                            {days > 0 && <p className="font-bold">{days} {days === 1 ? "dag" : "dagar"}</p>}
                            <p className="text-3xl font-bold tabular-nums">{clock}</p>
                        </>
                    )}
                </div>
                <div className="w-8 flex flex-col items-center gap-3 pt-2">
                    <span className="size-7 rounded-full bg-accent border-4 border-ink" />
                    <span className="size-7 rounded-full bg-accent border-4 border-ink" />
                    <span className="flex-1 w-full bg-[repeating-linear-gradient(#3b1712_0_3px,transparent_3px_7px)]" />
                </div>
            </div>
            <p className="mt-6 font-display text-3xl font-bold leading-tight">
                {isOn ? "Kalle Anka är på!" : "Till Kalle Anka klockan tre"}
            </p>
            <p className="mt-2 max-w-xs">Alla spel pausas. Ingen pratar. Det är tradition.</p>
        </div>
    );
}
