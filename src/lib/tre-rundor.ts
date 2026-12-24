import { shuffle } from "@/lib/party";

export const WORD_COUNT = 30;
export const TURN_SECONDS = 30;

export interface TreRundorState {
    phase: "setup" | "ready" | "turn" | "review" | "done";
    teams: string[];
    scores: number[];
    words: string[];
    /** Words left in this round. The first one is on screen. */
    pool: string[];
    /** Words guessed in the current turn, not counted until the review is confirmed. */
    guessed: string[];
    round: number;
    team: number;
    endsAt: number;
    saved: boolean;
}

export const initialState: TreRundorState = {
    phase: "setup", teams: [], scores: [], words: [], pool: [], guessed: [], round: 0, team: 0, endsAt: 0, saved: false,
};

export function newGame(teams: string[], allWords: string[]): TreRundorState {
    const words = shuffle(allWords).slice(0, WORD_COUNT);
    return { ...initialState, phase: "ready", teams, scores: teams.map(() => 0), words, pool: words };
}

export function markCorrect(s: TreRundorState): TreRundorState {
    const [word, ...pool] = s.pool;
    return { ...s, pool, guessed: [...s.guessed, word], phase: pool.length === 0 ? "review" : "turn" };
}

export function skipWord(s: TreRundorState): TreRundorState {
    const [word, ...pool] = s.pool;
    return { ...s, pool: [...pool, word] };
}

export function confirmTurn(s: TreRundorState, rejected: string[]): TreRundorState {
    const points = s.guessed.length - rejected.length;
    const pool = shuffle([...s.pool, ...rejected]);
    const roundOver = pool.length === 0;
    const round = roundOver ? s.round + 1 : s.round;
    return {
        ...s,
        scores: s.scores.map((score, i) => (i === s.team ? score + points : score)),
        guessed: [],
        pool: roundOver ? shuffle(s.words) : pool,
        round,
        team: (s.team + 1) % s.teams.length,
        phase: round === 3 ? "done" : "ready",
    };
}
