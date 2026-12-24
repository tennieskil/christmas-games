const Flame = ({ x, y }: { x: number; y: number }) => (
    <>
        <path d={`M${x} ${y}v9`} stroke="#fff" strokeWidth="3" />
        <path className="flicker" d={`M${x} ${y - 9}c4 5 3 9 0 9s-4-4 0-9Z`} fill="#ffb52e" />
    </>
);

const Face = ({ hair }: { hair: string }) => (
    <>
        <path d="M17 50C14 28 20 22 30 22s16 6 13 28Z" fill={hair} />
        <circle cx="30" cy="35" r="10" fill="#f6cfae" />
        <path d="M26 34h.1M34 34h.1" stroke="#3b1712" strokeWidth="3" strokeLinecap="round" />
        <path d="M27 39q3 3 6 0" stroke="#3b1712" strokeWidth="1.5" fill="none" />
    </>
);

const Gown = () => <path d="M22 45h16l12 63H10Z" fill="#fff" stroke="#7f9cc0" strokeWidth="2" />;

const Figure = ({ children }: { children: React.ReactNode }) => (
    <svg viewBox="0 0 60 110" className="h-24 md:h-28 overflow-visible">{children}</svg>
);

const Maid = ({ hair }: { hair: string }) => (
    <Figure>
        <Face hair={hair} />
        <Gown />
        <path d="M20 27q10-6 20 0" stroke="#f6bd4f" strokeWidth="4" fill="none" strokeDasharray="2 1.5" />
        <path d="M23 66h14" stroke="#f6bd4f" strokeWidth="4" strokeDasharray="2 1.5" />
        <Flame x={14} y={54} />
        <path d="M27 54 14 63" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
    </Figure>
);

const StarBoy = () => (
    <Figure>
        <Face hair="#8a5a2b" />
        <Gown />
        <path d="m18 28 12-36 12 36Z" fill="#fff" stroke="#7f9cc0" strokeWidth="2" />
        <path d="M30 8h.1M26 20h.1M34 20h.1" stroke="#f6bd4f" strokeWidth="6" strokeLinecap="round" />
        <path d="M8 24v72" stroke="#8a5a2b" strokeWidth="3" />
        <path d="m8 8 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#f6bd4f" />
        <path d="M27 54 9 62" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
    </Figure>
);

export default function LuciaTrain() {
    return (
        <div aria-hidden className="overflow-hidden pointer-events-none pt-8">
            <div className="lucia-train flex w-max gap-3 md:gap-5">
                <Figure>
                    <Face hair="#e3b04b" />
                    <Gown />
                    <path d="M22 62h16l-3 7 2 24h-7l-1-24h-6Z" fill="#c92a1c" />
                    <path d="M19 27q11-7 22 0" stroke="#2f7a4f" strokeWidth="6" fill="none" />
                    {[20, 27, 33, 40].map((x) => <Flame key={x} x={x} y={14} />)}
                </Figure>
                <Maid hair="#6b3a1c" />
                <Maid hair="#d9812f" />
                <StarBoy />
                <Maid hair="#2d1a12" />
                <StarBoy />
                {/* Pepparkaksgubbe */}
                <Figure>
                    <path d="M30 48v28M12 58h36M30 74 19 100M30 74l11 26" stroke="#9a5727" strokeWidth="16" strokeLinecap="round" />
                    <circle cx="30" cy="36" r="15" fill="#9a5727" />
                    <path d="M25 33h.1M35 33h.1" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
                    <path d="M24 40q6 6 12 0M8 54v8M52 54v8M14 98l9 4M46 98l-9 4" stroke="#fff" strokeWidth="2.5" fill="none" />
                    <path d="M30 58h.1M30 70h.1" stroke="#c92a1c" strokeWidth="6" strokeLinecap="round" />
                </Figure>
                {/* Tomte */}
                <Figure>
                    <path d="M17 62h26l7 42H10Z" fill="#6f7c8c" />
                    <path d="M14 104h14v6H12ZM32 104h14l2 6H32Z" fill="#3b1712" />
                    <path d="M12 56C16 20 26 6 44 2c-4 12 2 34 4 54Z" fill="#c92a1c" />
                    <path d="M14 54q16 50 32 0Z" fill="#fff" />
                    <circle cx="30" cy="57" r="5" fill="#f0b591" />
                </Figure>
            </div>
        </div>
    );
}
