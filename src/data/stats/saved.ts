// Reading and writing the Stats table, which holds one row of stats per day.

import { Prisma } from '@prisma/client';
import prisma from '@/data/prisma/client';
import { SAVED_KEYS, SavedKey } from './sources';

const DAY_MS = 24 * 60 * 60 * 1000;

export type SavedValues = Partial<Record<SavedKey, number>>;

const SELECT_SAVED_KEYS = Object.fromEntries(SAVED_KEYS.map(key => [key, true])) as Record<SavedKey, true>;

// The most recent saved value of every stat, however old it is.
export async function lastSavedValues(): Promise<SavedValues> {
    return newestValues(await prisma.stats.findMany({
        select: SELECT_SAVED_KEYS,
        orderBy: { date: 'desc' },
        take: 100,
    }));
}

// The value every stat had 7 days ago: the newest one saved between 14 and 6.5 days ago.
// 6.5 rather than 7 so that the row captured a week ago still counts when today's request
// comes a little earlier in the day than that capture did.
export async function savedValuesWeekAgo(): Promise<SavedValues> {
    const now = Date.now();
    return newestValues(await prisma.stats.findMany({
        select: SELECT_SAVED_KEYS,
        where: { date: { gte: new Date(now - 14 * DAY_MS), lte: new Date(now - 6.5 * DAY_MS) } },
        orderBy: { date: 'desc' },
    }));
}

// Writes values into today's row (UTC), creating the row if there isn't one yet.
// Only the given values are touched, so the daily capture and the laptop scraper can
// both write to the same day in either order.
export async function saveToday(values: SavedValues, extra: { pageVisits?: Prisma.InputJsonValue } = {}) {
    const startOfToday = new Date(new Date().setUTCHours(0, 0, 0, 0));
    const data = { ...values, ...extra };

    const today = await prisma.stats.findFirst({
        where: { date: { gte: startOfToday, lt: new Date(startOfToday.getTime() + DAY_MS) } },
        orderBy: { date: 'desc' },
        select: { id: true },
    });

    const row = today
        ? await prisma.stats.update({ where: { id: today.id }, data, select: { id: true, date: true } })
        : await prisma.stats.create({ data, select: { id: true, date: true } });

    return { ...row, created: !today };
}


// For each stat, its value in the first row that has one. Rows must be newest first.
// Old rows hold -4 where a source had failed, which counts as no value.
function newestValues(rows: Record<SavedKey, number | null>[]): SavedValues {
    const values: SavedValues = {};
    for (const key of SAVED_KEYS) {
        const value = rows.map(row => row[key]).find(value => value != null && value >= 0);
        if (value != null)
            values[key] = value;
    }
    return values;
}
