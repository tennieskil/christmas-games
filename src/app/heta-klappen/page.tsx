"use client";

import dynamic from "next/dynamic";

// The game reads its saved state from localStorage, so it only renders in the browser
const HetaKlappen = dynamic(() => import("@/components/HetaKlappen"), { ssr: false });

export default function Page() {
    return <HetaKlappen />;
}
