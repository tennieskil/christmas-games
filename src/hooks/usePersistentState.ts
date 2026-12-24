"use client";

import { useEffect, useState } from "react";

/** useState that survives a reload. Only use it in components that are not server-rendered. */
export function usePersistentState<T>(key: string, initial: T) {
    const [state, setState] = useState<T>(() => {
        try {
            const stored = localStorage.getItem(key);
            return stored ? JSON.parse(stored) : initial;
        } catch {
            return initial;
        }
    });

    useEffect(() => {
        localStorage.setItem(key, JSON.stringify(state));
    }, [key, state]);

    return [state, setState] as const;
}
