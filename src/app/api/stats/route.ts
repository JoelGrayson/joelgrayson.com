import { diffStats } from '@/data/stats/live';
import { lastSavedValues, savedValuesWeekAgo } from '@/data/stats/saved';

export const dynamic = 'force-dynamic';

// The latest saved value of every stat plus its change over the last 7 days.
// Reads only the Stats table, so it is fast enough for the home page and /stats.
// For up-to-the-minute numbers use /api/live-stats.
export async function GET() {
    const [latest, weekAgo] = await Promise.all([lastSavedValues(), savedValuesWeekAgo()]);

    return Response.json(
        { ...latest, diff: diffStats(latest, weekAgo) },
        { headers: { 'Cache-Control': 'no-store' } },
    );
}
