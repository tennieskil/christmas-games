"use client";

import { useEffect, useState } from "react";

type GoatState = "standing" | "burning" | "burnt";

const TEXT: Record<GoatState, { status: string; action: string }> = {
    standing: { status: "Gävlebocken står än. Hur länge till?", action: "Tänd på bocken" },
    burning: { status: "BOCKEN BRINNER!", action: "Ring 112!" },
    burnt: { status: "Det gick som det brukar.", action: "Bygg en ny bock" },
};

const FLAMES = [
    [40, 110, 1], [70, 95, 1.4], [100, 92, 1.7], [130, 96, 1.5], [160, 70, 1.3], [184, 62, 0.9], [66, 190, 1], [146, 190, 1.1],
];

export default function Julbock({ onBurnt }: { onBurnt?: () => void }) {
    const [state, setState] = useState<GoatState>("standing");

    useEffect(() => {
        if (state !== "burning") return;
        const timer = setTimeout(() => {
            setState("burnt");
            onBurnt?.();
        }, 4500);
        return () => clearTimeout(timer);
    }, [state, onBurnt]);

    const straw = state === "burnt" ? "#3a3231" : "#e0a83a";
    const strand = state === "burnt" ? "#574b48" : "#f8d37c";
    const ribbon = state === "burnt" ? "#221b1b" : "#c92a1c";

    const limbs = "M70 105 62 188M88 108l4 80M136 108l-4 80M152 105l8 83M150 105 172 58M168 56l34 14M66 96 48 78";
    const horns = "M172 48C168 8 116-4 92 22c-14 16-6 38 10 36";

    return (
        <div className="flex flex-col items-center text-center">
            <svg aria-hidden viewBox="0 0 230 200" className="w-64 md:w-80 overflow-visible">
                <ellipse cx="112" cy="192" rx="92" ry="8" fill="#c3d2e4" />
                <g fill="none" strokeLinecap="round">
                    <path d={horns} stroke={straw} strokeWidth="13" />
                    <path d={horns} stroke={strand} strokeWidth="3" strokeDasharray="9 6" />
                    <path d={limbs} stroke={straw} strokeWidth="18" />
                    <path d="M74 104h74" stroke={straw} strokeWidth="46" />
                    <path d={limbs} stroke={strand} strokeWidth="3" strokeDasharray="12 7" />
                    <path d="M60 90h102M58 100h106M58 110h104M62 120h98" stroke={strand} strokeWidth="2.5" strokeDasharray="22 6" />
                    <path d="M196 80l-3 22M202 80l2 18" stroke={straw} strokeWidth="4" />
                </g>
                <path
                    d="M84 80v48M112 80v48M140 80v48M57 150l18 1M83 150l18-1M123 150l18 1M146 150l18-2M151 78l20 10M184 53l-6 19M96 12l10 14M140-3l-3 15M55 176l18 1M84 176h18M122 176h18M149 177l18-1"
                    stroke={ribbon}
                    strokeWidth="6"
                />
                <circle cx="182" cy="59" r="3" fill="#2a1410" />
                {state === "burning" && FLAMES.map(([x, y, scale], i) => (
                    <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}>
                        <g className="flicker" style={{ animationDelay: `-${i * 0.07}s` }}>
                            <path d="M0-58c6 18 22 26 20 44C18-2 9 4 0 4S-18-2-20-14c-1-12 8-14 10-26 4 4 6 8 6 12 4-8 6-18 4-30Z" fill="#f4511e" />
                            <path d="M1-30C4-20 12-14 11-7 10 0 5 3 0 3s-10-3-11-10C-11-14-4-18 1-30Z" fill="#ffd54a" />
                        </g>
                    </g>
                ))}
            </svg>
            <p role="status" className={`mt-4 font-display font-bold leading-tight ${state === "burning" ? "text-4xl text-primary" : "text-3xl"}`}>
                {TEXT[state].status}
            </p>
            <button
                onClick={() => setState(state === "standing" ? "burning" : "standing")}
                disabled={state === "burning"}
                className="btn-primary mt-4"
            >
                {TEXT[state].action}
            </button>
        </div>
    );
}
