"use client";

import dynamic from "next/dynamic";

// The game reads its saved state from localStorage, so it only renders in the browser
const TreRundor = dynamic(() => import("@/components/TreRundor"), { ssr: false });

export default function Page() {
    return <TreRundor />;
}
