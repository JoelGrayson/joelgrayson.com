import crypto from 'crypto';
import * as z from 'zod';
import { saveToday } from '@/data/stats/saved';
import { PUSHED_KEYS } from '@/data/stats/sources';

export const dynamic = 'force-dynamic';

// Takes the stats this site can't fetch on its own and saves them into today's row of
// the Stats table. Used by the laptop scraper for Chrome extension user counts.
//
// Auth: Authorization: Bearer <STATS_INGEST_SECRET>
// Body: { "focusUsers": 1753, "homeworkCheckerUsers": 8176 }   (any of PUSHED_KEYS)

const count = z.number().int().nonnegative().optional();
const bodySchema = z.object(Object.fromEntries(PUSHED_KEYS.map(key => [key, count]))).strict();

export async function POST(request: Request) {
    if (!isAuthorized(request))
        return new Response('unauthorized', { status: 401 });

    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
        return Response.json({ error: 'invalid body', issues: parsed.error.issues }, { status: 400 });
    if (Object.keys(parsed.data).length === 0)
        return Response.json({ error: 'empty body' }, { status: 400 });

    const row = await saveToday(parsed.data);
    return Response.json({ ...row, values: parsed.data });
}

function isAuthorized(request: Request) {
    const expected = process.env.STATS_INGEST_SECRET;
    if (!expected)
        return false; // refuse everything until the secret is configured

    const header = request.headers.get('authorization') ?? '';
    const provided = header.startsWith('Bearer ') ? header.slice(7) : '';
    return provided.length === expected.length
        && crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
}
