"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import DalaHorse from "./DalaHorse";
import KnitBand from "./KnitBand";
import Scenery from "./Scenery";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isPuzzlePage = pathname.startsWith("/puzzles/");
    const isJulpusselPage = pathname.startsWith("/julpussel/");
    const isEmojiPage = pathname.startsWith("/emojis");
    const isForeheadPage = pathname.startsWith("/forehead");
    const isPartyPage = pathname.startsWith("/tre-rundor") || pathname.startsWith("/heta-klappen");
    const isHideHeader = isPuzzlePage || isJulpusselPage || isEmojiPage || isForeheadPage || isPartyPage;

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
                            <Link href="/emojis" className="hover:text-accent transition-colors">Emojis</Link>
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
