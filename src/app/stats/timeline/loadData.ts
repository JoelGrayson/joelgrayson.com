import prisma from '@/data/prisma/client';
import { BOARD_ROWS, BoardRow } from '@/data/stats/board';
import { SAVED_KEYS, SavedKey, StatKey, getSource } from '@/data/stats/sources';

// The chart draws whatever is on the Joelesque Empire Board. These are the ones shown
// under "Main"; "All" shows every row of the board.
const MAIN: StatKey[] = ['editTimeUsers', 'homeworkCheckerUsers', 'focusUsers'];

// What each of the board's icons counts
const UNITS: Record<BoardRow['icon'], string> = { person: 'users', search: 'searches', eye: 'visitors', tshirt: 'orders' };

export type Series = { key: StatKey; label: string; main: boolean };

// One per day, oldest first. t = the day's midnight (UTC) in ms. A stat is left out on
// the days it has no value.
export type Point = { t: number } & Partial<Record<StatKey, number>>;

export async function loadData(): Promise<{ series: Series[]; points: Point[] }> {
    const series = BOARD_ROWS.map(({ stat, label, icon }) => ({
        key: stat,
        label: `${label} ${UNITS[icon]}`,
        main: MAIN.includes(stat),
    }));

    const days = new Map<number, Point>();
    function add(date: Date, key: StatKey, value: number) {
        const t = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
        if (!days.has(t))
            days.set(t, { t });
        days.get(t)![key] = value; // a later value on the same day replaces the earlier one
    }

    // Stats saved in the Stats table
    const isSaved = (key: StatKey): key is SavedKey => (SAVED_KEYS as StatKey[]).includes(key);
    const savedKeys = series.map(({ key }) => key).filter(isSaved);
    const rows: ({ date: Date } & Partial<Record<SavedKey, number | null>>)[] = await prisma.stats.findMany({
        select: { date: true, ...Object.fromEntries(savedKeys.map(key => [key, true])) },
        orderBy: { date: 'asc' },
    });
    for (const row of rows) {
        for (const key of savedKeys) {
            const value = row[key];
            if (value != null && value >= 0) // old rows hold -4 where a source had failed
                add(row.date, key, value);
        }
    }

    // The others (e.g. Plausible visitors) come with their own history. One failing
    // only leaves its line out.
    await Promise.all(series.filter(({ key }) => !isSaved(key)).map(async ({ key }) => {
        try {
            for (const { date, value } of await getSource(key).history?.() ?? [])
                add(date, key, value);
        } catch (err) {
            console.error(`Could not load the history of ${key}:`, err);
        }
    }));

    return { series, points: [...days.values()].sort((a, b) => a.t - b.t) };
}
