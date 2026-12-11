import { getLiveStats, LIVE_CACHE_HEADERS } from '@/data/stats/live';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

// The current value of every stat (at most 5 minutes old). See src/data/stats/sources.ts
export async function GET() {
    return Response.json(await getLiveStats(), { headers: LIVE_CACHE_HEADERS });
}
