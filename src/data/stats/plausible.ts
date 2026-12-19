import env from '@/helpers/env';

// All-time unique visitors of a site tracked by Plausible (plausible.io), counted up to
// and including the day of `until`. Plausible's aggregate endpoint reads precomputed
// rollups, so a multi-year range costs the same as a 7-day one.
export default async function getPlausibleVisitors(siteId: string, until: Date): Promise<number> {
    if (!env.PLAUSIBLE_API_KEY)
        throw new Error('PLAUSIBLE_API_KEY is not set');

    const url = 'https://plausible.io/api/v1/stats/aggregate'
        + `?site_id=${encodeURIComponent(siteId)}`
        + `&period=custom&date=2020-01-01,${until.toISOString().slice(0, 10)}`
        + '&metrics=visitors';

    const res = await fetch(url, {
        headers: { Authorization: `Bearer ${env.PLAUSIBLE_API_KEY}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok)
        throw new Error(`Plausible responded ${res.status} for ${siteId}`);

    return (await res.json()).results.visitors.value;
}
