"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import DalaHorse from "./DalaHorse";
import Julbock from "./Julbock";
import KnitBand from "./KnitBand";
import Scenery from "./Scenery";
import { useIsClient } from "@/hooks/useStoredState";

// Visitors must burn the Gävle goat once per device before they get in
const GOAT_BURNT_KEY = "gavlebocken_brand";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isClient = useIsClient();
    const [burnt, setBurnt] = useState(false);
    const isPuzzlePage = pathname.startsWith("/puzzles/");
    const isJulpusselPage = pathname.startsWith("/julpussel/");
    const isPartyPage = pathname.startsWith("/tre-rundor") || pathname.startsWith("/heta-klappen") || pathname.startsWith("/tomteskalan");
    const isHideHeader = isPuzzlePage || isJulpusselPage || isPartyPage;

    // localStorage only exists in the browser, so the server renders just the scenery
    if (!isClient) return <Scenery />;

    if (!burnt && localStorage.getItem(GOAT_BURNT_KEY) !== "1") {
        return (
            <>
                <Scenery />
                <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-12">
                    <h1 className="text-center text-6xl md:text-8xl font-bold leading-none">
                        Bränn bocken för att komma in
                    </h1>
                    <Julbock
                        onBurnt={() => {
                            localStorage.setItem(GOAT_BURNT_KEY, "1");
                            setBurnt(true);
                        }}
                    />
                </main>
            </>
        );
    }

    return (
        <>
            <Scenery />
            {!isHideHeader && (
                <nav className="fixed top-0 w-full z-50 bg-primary shadow-[0_8px_24px_rgb(3_8_20/0.5)]">
                    <div className="px-4 md:px-6 py-2 flex justify-between items-center">
                        <Link href="/" className="flex items-center gap-2 rounded-lg font-display text-3xl font-bold">
                            <span className="rounded-full bg-foreground p-1.5"><DalaHorse className="size-8" /></span>
                            Julspel
                        </Link>
                        <div className="flex gap-5 md:gap-8 font-bold">
                            <Link href="/julpussel/1" className="hover:text-accent transition-colors">Pussel</Link>
                        </div>
                    </div>
                    <KnitBand className="h-10" />
                </nav>
            )}
            <main className={`${isHideHeader ? 'pt-4 md:pt-8' : 'pt-24'} min-h-screen`}>
                {children}
            </main>
        </>
    );
}
