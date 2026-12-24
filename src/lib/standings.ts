export interface PuzzleCompletion {
    team_name: string;
    puzzle_id?: number;
    completed_at: string;
    duration_seconds?: number;
}

export const teamKey = (name: string) => name.trim().toLocaleLowerCase("sv");

/** Each team's first completion of one game, fastest first. */
export function gameResults(completions: PuzzleCompletion[], puzzleId: number) {
    const first = new Map<string, PuzzleCompletion>();
    for (const c of completions) {
        if (c.puzzle_id !== puzzleId) continue;
        const existing = first.get(teamKey(c.team_name));
        if (!existing || Date.parse(c.completed_at) < Date.parse(existing.completed_at)) {
            first.set(teamKey(c.team_name), c);
        }
    }
    return [...first.values()].sort((a, b) => (a.duration_seconds ?? 0) - (b.duration_seconds ?? 0));
}

export interface Standing {
    rank: number;
    teamName: string;
    solved: number[];
    totalSeconds: number;
}

/** Most games solved first, then lowest total time. Exact ties share a rank. */
export function overallStandings(completions: PuzzleCompletion[], puzzleIds: number[]): Standing[] {
    const teams = new Map<string, Standing>();
    for (const id of puzzleIds) {
        for (const c of gameResults(completions, id)) {
            const key = teamKey(c.team_name);
            const team = teams.get(key) ?? { rank: 0, teamName: c.team_name.trim(), solved: [], totalSeconds: 0 };
            team.solved.push(id);
            team.totalSeconds += c.duration_seconds ?? 0;
            teams.set(key, team);
        }
    }
    const sorted = [...teams.values()].sort(
        (a, b) => b.solved.length - a.solved.length || a.totalSeconds - b.totalSeconds
    );
    sorted.forEach((team, i) => {
        const prev = sorted[i - 1];
        const tied = prev && prev.solved.length === team.solved.length && prev.totalSeconds === team.totalSeconds;
        team.rank = tied ? prev.rank : i + 1;
    });
    return sorted;
}
