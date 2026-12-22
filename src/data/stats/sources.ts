// Every stat joelgrayson.com tracks, and how to get its current value.
//
// How stats flow:
//   live     GET /api/live-stats         fetches every stat below right now
//   daily    GET /api/stats/capture      saves the live stats as today's row of the Stats table
//                                        (Vercel cron, see vercel.json)
//   pushed   POST /api/ingest-stats      stats this site can't fetch itself. Chrome extension
//                                        user counts need a signed-in browser, so the laptop
//                                        scraper pushes them once a day.
//   board    GET /api/live-stats/board   live stats + 7-day change for the Joelesque Empire Board
//   site     GET /api/stats              the latest saved stats + 7-day change (home page, /stats)
//
// To add a stat: add it here. If the Stats table has a column with the same name it is saved
// every day and its 7-day change works automatically. To show it on the board, add a row in
// src/data/stats/board.ts.

import { Prisma } from '@prisma/client';
import prisma from '@/data/prisma/client';
import getAppStoreDownloads, { BUSEROO, EDIT_TIME } from './appStore';
import getPlausibleVisitors, { getPlausibleVisitorHistory } from './plausible';

const FETCH_TIMEOUT_MS = 8_000;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

type Source = {
    // Current value. Omitted for pushed stats, whose live value is the last one saved.
    now?: () => Promise<number>;
    // Value 7 days ago. Only needed for stats without a column in the Stats table.
    weekAgo?: () => Promise<number>;
    // Value at the end of every past day. Only needed for stats without a column in the
    // Stats table, so /stats/timeline can chart them too.
    history?: () => Promise<{ date: Date; value: number }[]>;
};

export const SOURCES = {
    // Pushed by the laptop scraper (weekly users from the Chrome Web Store developer dashboard)
    focusUsers: {},
    homeworkCheckerUsers: {},

    // First-time downloads from Apple's sales reports
    editTimeUsers: { now: () => getAppStoreDownloads(EDIT_TIME) },
    buserooDownloads: { now: () => getAppStoreDownloads(BUSEROO) },

    // My other sites
    buserooSearches: { now: () => getNumber('https://buseroo.com/api/stats/n-searches') },
    buserooUsers: { now: () => getNumber('https://buseroo.com/api/stats/n-users') },
    shirtocracyOrders: { now: () => getNumber('https://shirtocracy.com/api/stats/n-orders') },
    shanghaiDictionarySearches: {
        now: async () => (await getJson('https://shanghaidictionary.com/api/analytics/searches')).searches,
    },

    // This site
    blogViews: {
        now: async () => (await prisma.article.aggregate({ _sum: { views: true } }))._sum.views ?? 0,
    },
    driveDownloadLinkGeneratorVisits: { now: () => getPageVisits('/software/drive-download-link-generator') },
    dropboxDownloadLinkGeneratorVisits: { now: () => getPageVisits('/software/dropbox-download-link-generator') },
    boxDownloadLinkGeneratorVisits: { now: () => getPageVisits('/software/box-download-link-generator') },

    // All-time unique visitors from Plausible. Not columns of the Stats table, so Plausible
    // is asked for the week-ago value too.
    wasianVisitors: plausible('wasian.io'),
    memorizeThePresidentsVisitors: plausible('memorizethepresidents.com'),
} satisfies Record<string, Source>;

export type StatKey = keyof typeof SOURCES;
export type StatValues = Record<StatKey, number | null>;
export const STAT_KEYS = Object.keys(SOURCES) as StatKey[];

export function getSource(key: StatKey): Source {
    return SOURCES[key];
}

// Stats with a column in the Stats table are the ones saved every day
export type SavedKey = Extract<StatKey, keyof Prisma.StatsUncheckedCreateInput>;
export const SAVED_KEYS = STAT_KEYS.filter(key => key in Prisma.StatsScalarFieldEnum) as SavedKey[];

// Stats that have to be pushed in through /api/ingest-stats
export const PUSHED_KEYS = SAVED_KEYS.filter(key => !getSource(key).now);


// Helpers
async function getJson(url: string) {
    const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!res.ok)
        throw new Error(`${url} responded ${res.status}`);
    return res.json();
}

// For endpoints whose whole response is one number
async function getNumber(url: string): Promise<number> {
    return getJson(url);
}

async function getPageVisits(url: string): Promise<number> {
    const page = await prisma.pageVisits.findUnique({ where: { url }, select: { visits: true } });
    return page?.visits ?? 0;
}

function plausible(siteId: string): Source {
    return {
        now: () => getPlausibleVisitors(siteId, new Date()),
        weekAgo: () => getPlausibleVisitors(siteId, new Date(Date.now() - WEEK_MS)),
        history: () => getPlausibleVisitorHistory(siteId),
    };
}
