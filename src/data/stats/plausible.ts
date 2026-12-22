import env from '@/helpers/env';

// Plausible only has data from 2020 on, so this is "since the beginning" for any site
const ALL_TIME_FROM = '2020-01-01';

// All-time unique visitors of a site tracked by Plausible (plausible.io), counted up to
// and including the day of `until`. Plausible's aggregate endpoint reads precomputed
// rollups, so a multi-year range costs the same as a 7-day one.
export default async function getPlausibleVisitors(siteId: string, until: Date): Promise<number> {
    return (await askPlausible('aggregate', siteId, until)).results.visitors.value;
}

// All-time unique visitors at the end of every day, from the site's first visitor until today.
// Plausible counts a visit that runs past midnight on both days, so its daily numbers add
// up to slightly more than its own all-time count. The running total is scaled to end
// exactly on that count, which is the number the board shows.
export async function getPlausibleVisitorHistory(siteId: string): Promise<{ date: Date; value: number }[]> {
    const today = new Date();
    const [timeseries, total] = await Promise.all([
        askPlausible('timeseries', siteId, today, '&interval=date'),
        getPlausibleVisitors(siteId, today),
    ]);
    const days: { date: string; visitors: number }[] = timeseries.results;
    const sum = days.reduce((sum, day) => sum + day.visitors, 0);

    const history = [];
    let runningTotal = 0;
    for (const day of days) {
        runningTotal += day.visitors;
        if (runningTotal > 0)
            history.push({ date: new Date(day.date), value: Math.round(runningTotal * total / sum) });
    }
    return history;
}

async function askPlausible(endpoint: 'aggregate' | 'timeseries', siteId: string, until: Date, extra = '') {
    if (!env.PLAUSIBLE_API_KEY)
        throw new Error('PLAUSIBLE_API_KEY is not set');

    const url = `https://plausible.io/api/v1/stats/${endpoint}`
        + `?site_id=${encodeURIComponent(siteId)}`
        + `&period=custom&date=${ALL_TIME_FROM},${until.toISOString().slice(0, 10)}`
        + '&metrics=visitors' + extra;

    const res = await fetch(url, {
        headers: { Authorization: `Bearer ${env.PLAUSIBLE_API_KEY}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok)
        throw new Error(`Plausible responded ${res.status} for ${siteId}`);

    return res.json();
}
