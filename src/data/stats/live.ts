import { STAT_KEYS, StatValues, getSource } from './sources';
import { lastSavedValues, savedValuesWeekAgo } from './saved';

const SOURCE_TIMEOUT_MS = 10_000;

// For the public routes that return live stats. Vercel's edge keeps each response for 5
// minutes, so a flood of requests causes one real fetch of every source, not thousands.
export const LIVE_CACHE_HEADERS = { 'Cache-Control': 'public, max-age=0, s-maxage=300' };

// The current value of every stat.
// A stat that can't be fetched right now (its source is down or slow, or it is pushed in
// by the laptop scraper) falls back to the last value saved in the Stats table, so one
// broken source never takes the rest down. null = no value at all.
export async function getLiveStats(): Promise<StatValues> {
    const lastSaved: Promise<Partial<StatValues>> = lastSavedValues().catch(err => {
        console.error('Could not read saved stats:', err);
        return {};
    });

    const values = await Promise.all(STAT_KEYS.map(async key => {
        const fetchNow = getSource(key).now;
        if (fetchNow) {
            try {
                return checkCount(await withTimeout(fetchNow()));
            } catch (err) {
                console.error(`Live stat ${key} failed, using the last saved value:`, err);
            }
        }
        return (await lastSaved)[key] ?? null;
    }));

    return toStatValues(values);
}

// Every stat's value 7 days ago: the saved value, or for stats that aren't saved, whatever
// their source reports for that day. null = unknown.
export async function getWeekAgoStats(): Promise<StatValues> {
    const saved: Promise<Partial<StatValues>> = savedValuesWeekAgo().catch(err => {
        console.error('Could not read saved stats:', err);
        return {};
    });

    const values = await Promise.all(STAT_KEYS.map(async key => {
        const fetchWeekAgo = getSource(key).weekAgo;
        if (!fetchWeekAgo)
            return (await saved)[key] ?? null;
        try {
            return checkCount(await withTimeout(fetchWeekAgo()));
        } catch (err) {
            console.error(`Week-ago stat ${key} failed:`, err);
            return null;
        }
    }));

    return toStatValues(values);
}

// Change of every stat between two sets of values. null = unknown.
export function diffStats(now: Partial<StatValues>, before: Partial<StatValues>): StatValues {
    return toStatValues(STAT_KEYS.map(key => {
        const a = now[key], b = before[key];
        return a == null || b == null ? null : a - b;
    }));
}


function toStatValues(values: (number | null)[]): StatValues {
    return Object.fromEntries(STAT_KEYS.map((key, i) => [key, values[i]])) as StatValues;
}

// Stats are all counts, so anything else coming back from a source is a failure
function checkCount(value: unknown): number {
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0)
        throw new Error(`Expected a count but got ${JSON.stringify(value)}`);
    return value;
}

function withTimeout<T>(promise: Promise<T>): Promise<T> {
    let timer: ReturnType<typeof setTimeout>;
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`Timed out after ${SOURCE_TIMEOUT_MS}ms`)), SOURCE_TIMEOUT_MS);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
