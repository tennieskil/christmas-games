"use client";

import { useState, useSyncExternalStore } from "react";

export const JULPUSSEL_PREFIX = "julpussel_";

/** useState kept in localStorage. Only use it in components that render after hydration. */
export function useStoredState<T>(name: string, initial: T) {
    const key = JULPUSSEL_PREFIX + name;
    const [value, setValue] = useState<T>(() => {
        try {
            const stored = localStorage.getItem(key);
            return stored ? JSON.parse(stored) : initial;
        } catch {
            return initial;
        }
    });
    const save = (next: T) => {
        setValue(next);
        localStorage.setItem(key, JSON.stringify(next));
    };
    return [value, save] as const;
}

const noSubscription = () => () => {};
export const useIsClient = () => useSyncExternalStore(noSubscription, () => true, () => false);
