"use client";

import { useEffect } from "react";

/** Keeps the screen on while active. Browsers drop the lock when the tab is hidden, so ask again on return. */
export function useWakeLock(active: boolean) {
    useEffect(() => {
        if (!active || !("wakeLock" in navigator)) return;
        let lock: WakeLockSentinel | undefined;
        let stopped = false;

        const request = async () => {
            if (document.visibilityState !== "visible") return;
            try {
                const next = await navigator.wakeLock.request("screen");
                if (stopped) next.release();
                else lock = next;
            } catch {
                // Not allowed, for example in low power mode. The game works anyway.
            }
        };

        request();
        document.addEventListener("visibilitychange", request);
        return () => {
            stopped = true;
            document.removeEventListener("visibilitychange", request);
            lock?.release();
        };
    }, [active]);
}
