import { supabase } from "@/lib/supabase";

// The party games share the puzzle_completions table with the puzzles, so no migration is needed.
// For these ids, `duration_seconds` holds the SCORE, not a time:
// - Tre rundor: number of guessed words (most wins)
// - Heta klappen: number of times the team was holding the present (fewest wins)
// - Tomteskalan: points (most wins)
// All teams in one saved session share the same `completed_at`.
export const TRE_RUNDOR_ID = 201;
export const HETA_KLAPPEN_ID = 202;
export const TOMTESKALAN_ID = 203;

export async function saveScores(gameId: number, teams: string[], scores: number[]) {
    const completedAt = new Date().toISOString();
    const { error } = await supabase.from("puzzle_completions").insert(
        teams.map((team, i) => ({
            team_name: team,
            puzzle_id: gameId,
            duration_seconds: scores[i],
            completed_at: completedAt,
        }))
    );
    if (error) throw error;
}

export function shuffle<T>(items: T[]): T[] {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}
