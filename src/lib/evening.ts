import { HETA_KLAPPEN_ID, TOMTESKALAN_ID, TRE_RUNDOR_ID } from "@/lib/party";
import { gameResults, teamKey, type PuzzleCompletion } from "@/lib/standings";

const PLACEMENT_POINTS = [5, 3, 2];

/** Teams in the latest saved session of a party game, best first. `value` is lower for a better score. */
function partyResults(completions: PuzzleCompletion[], gameId: number) {
    const rows = completions.filter((c) => c.puzzle_id === gameId);
    const latest = Math.max(...rows.map((c) => Date.parse(c.completed_at)));
    const sign = gameId === HETA_KLAPPEN_ID ? 1 : -1;
    return rows
        .filter((c) => Date.parse(c.completed_at) === latest)
        .map((c) => ({ team: c.team_name, value: sign * (c.duration_seconds ?? 0) }))
        .sort((a, b) => a.value - b.value);
}

export interface EveningStanding {
    rank: number;
    teamName: string;
    /** Points per game id. A game the team has not finished is missing. */
    points: Record<number, number>;
    total: number;
}

/** Each game gives 5, 3 and 2 points for the top three and 1 to everyone else. Ties share the better placement. */
export function eveningStandings(completions: PuzzleCompletion[], puzzleIds: number[]): EveningStanding[] {
    const teams = new Map<string, EveningStanding>();
    const addGame = (gameId: number, results: { team: string; value: number }[]) => {
        for (const { team, value } of results) {
            const place = results.findIndex((r) => r.value === value);
            const points = PLACEMENT_POINTS[place] ?? 1;
            const standing = teams.get(teamKey(team)) ?? { rank: 0, teamName: team.trim(), points: {}, total: 0 };
            standing.points[gameId] = points;
            standing.total += points;
            teams.set(teamKey(team), standing);
        }
    };

    for (const id of puzzleIds) {
        addGame(id, gameResults(completions, id).map((c) => ({ team: c.team_name, value: c.duration_seconds ?? 0 })));
    }
    for (const id of [TRE_RUNDOR_ID, HETA_KLAPPEN_ID, TOMTESKALAN_ID]) addGame(id, partyResults(completions, id));

    const sorted = [...teams.values()].sort((a, b) => b.total - a.total);
    for (const team of sorted) team.rank = sorted.findIndex((t) => t.total === team.total) + 1;
    return sorted;
}
