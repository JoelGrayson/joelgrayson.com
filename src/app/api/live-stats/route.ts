import { getLiveStats } from '@/data/stats/live';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

// The current value of every stat. See src/data/stats/sources.ts
export async function GET() {
    return Response.json(await getLiveStats(), { headers: { 'Cache-Control': 'no-store' } });
}
