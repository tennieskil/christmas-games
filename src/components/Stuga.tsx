import Link from "next/link";

const PAINT = {
    red: { wall: "#a62a1e", groove: "#972417", text: "text-foreground", door: "bg-[#1d4f7c] hover:bg-[#2a6ba5]" },
    yellow: { wall: "#eab04a", groove: "#dca13b", text: "text-ink", door: "bg-[#1d4f7c] hover:bg-[#2a6ba5]" },
    green: { wall: "#2f6b4c", groove: "#296144", text: "text-foreground", door: "bg-[#1d4f7c] hover:bg-[#2a6ba5]" },
    blue: { wall: "#3a6c98", groove: "#336189", text: "text-foreground", door: "bg-primary hover:bg-[#c2382a]" },
};

interface StugaProps {
    paint: keyof typeof PAINT;
    title: string;
    description: string;
    /** With a single door, the whole cottage is clickable */
    doors: { href: string; label: string }[];
    /** Drawn as a silhouette in the lit window, in a 100x80 box */
    children: React.ReactNode;
}

export default function Stuga({ paint, title, description, doors, children }: StugaProps) {
    const { wall, groove, text, door } = PAINT[paint];
    const boards = `repeating-linear-gradient(90deg, ${wall} 0 16px, ${groove} 16px 18px)`;

    return (
        <div className={`group relative flex flex-col w-full max-w-sm md:max-w-none md:w-[calc(33.333%-1rem)] transition-transform duration-300 hover:-translate-y-2 ${text}`}>
            <svg aria-hidden viewBox="0 0 300 150" className="block w-full overflow-visible">
                <circle className="smoke" cx="222" cy="14" r="8" fill="#dfe8f3" />
                <circle className="smoke" cx="222" cy="14" r="8" fill="#dfe8f3" style={{ animationDelay: "-2.5s" }} />
                <path d="M208 24h28v70h-28z" fill="#7a3a2c" />
                <path d="M203 18h38v9h-38z" fill="#eef4fb" />
                <path d="M20 151V134L150 24l130 110v17Z" fill={wall} />
                <path d="M4 140 150 18l146 122" fill="none" stroke="#fcf4e1" strokeWidth="13" />
                <path d="M-2 134 150 8l152 126" fill="none" stroke="#eef4fb" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
                {/* Attic window with an adventsljusstake */}
                <path d="M116 78h68v58h-68z" fill="#ffd877" stroke="#fcf4e1" strokeWidth="6" />
                <path d="M124 130h52M150 130V96M127 124l23-22 23 22" fill="none" stroke="#6b2a16" strokeWidth="4" />
                {[127, 135, 142.5, 150, 157.5, 165, 173].map((x, i) => {
                    const y = 117 - (3 - Math.abs(i - 3)) * 7;
                    return (
                        <g key={x}>
                            <path d={`M${x} ${y}v7`} stroke="#fff" strokeWidth="3" />
                            <circle cx={x} cy={y - 3} r="2.6" fill="#e8590c" />
                        </g>
                    );
                })}
            </svg>

            <div
                className="flex-1 mx-[6.67%] px-5 pt-3 pb-0 flex flex-col items-center text-center border-x-8 border-foreground"
                style={{ background: boards }}
            >
                <div className="w-full max-w-[190px] border-[6px] border-foreground bg-[radial-gradient(circle,#fff0b8,#ffc64f)] shadow-[0_0_34px_6px_rgb(255_200_80/0.5)] group-hover:shadow-[0_0_54px_16px_rgb(255_200_80/0.75)] transition-shadow">
                    <svg aria-hidden viewBox="0 0 100 80" className="block w-full text-ink">
                        {children}
                        <path d="M50 0v80M0 40h100" stroke="#fcf4e1" strokeWidth="2.5" opacity="0.9" />
                    </svg>
                </div>
                <h2 className="mt-5 text-4xl font-bold leading-none">{title}</h2>
                <p className="mt-3 mb-5">{description}</p>
                <div className="mt-auto w-full flex justify-center gap-2">
                    {doors.map(({ href, label }) => (
                        <Link
                            key={href}
                            href={href}
                            className={`flex-1 max-w-[210px] flex items-center justify-center rounded-t-xl border-x-[6px] border-t-[6px] border-foreground text-foreground leading-tight font-bold px-1 pt-5 pb-7 transition-colors ${door} ${doors.length === 1 ? "text-lg after:absolute after:inset-0" : ""}`}
                        >
                            {label}
                        </Link>
                    ))}
                </div>
            </div>
            <div aria-hidden className="h-6 -mt-3 rounded-full bg-snow relative" />
        </div>
    );
}
