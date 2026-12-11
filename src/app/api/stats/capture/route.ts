import crypto from 'crypto';
import prisma from '@/data/prisma/client';
import { getLiveStats } from '@/data/stats/live';
import { saveToday, SavedValues } from '@/data/stats/saved';
import { SAVED_KEYS } from '@/data/stats/sources';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Saves the live stats as today's row of the Stats table. Called once a day by Vercel
// (see "crons" in vercel.json). Running it again the same day just refreshes that row.
//
// Only Vercel's cron may call it: Vercel sends "Authorization: Bearer $CRON_SECRET", and
// everything else is turned away. So CRON_SECRET must be set in the project's environment
// variables or nothing gets saved. Add ?dryRun=1 to see what would be saved without saving.
export async function GET(request: Request) {
    if (!isAuthorized(request))
        return new Response('unauthorized', { status: 401 });

    const [live, pageVisits] = await Promise.all([getLiveStats(), prisma.pageVisits.findMany()]);

    const values: SavedValues = {};
    for (const key of SAVED_KEYS) {
        const value = live[key];
        if (value != null)
            values[key] = value;
    }

    if (new URL(request.url).searchParams.has('dryRun'))
        return Response.json({ dryRun: true, values });

    const row = await saveToday(values, { pageVisits });
    return Response.json({ ...row, values });
}

function isAuthorized(request: Request) {
    const expected = process.env.CRON_SECRET;
    if (!expected)
        return false; // refuse everything until the secret is configured

    const provided = request.headers.get('authorization') ?? '';
    const wanted = `Bearer ${expected}`;
    return provided.length === wanted.length
        && crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(wanted));
}
