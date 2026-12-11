import { diffStats, getLiveStats, getWeekAgoStats, LIVE_CACHE_HEADERS } from '@/data/stats/live';
import type { StatKey } from '@/data/stats/sources';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

// What the Joelesque Empire Board (an ESP32 with an e-ink screen) shows.
// The board draws these rows top to bottom, so changing the board's lineup only takes
// editing this list. No reflashing.
//   label   keep it short and ASCII: the board shrinks long labels, but has little room
//   icon    one of the bitmaps in the firmware's icons.h
//   stat    a key of SOURCES in src/data/stats/sources.ts
//   change  false hides the 7-day change for that row
type Row = { id: string; label: string; icon: 'person' | 'search' | 'eye' | 'tshirt'; stat: StatKey; change?: false };

const ROWS: Row[] = [
    { id: 'edittime',           label: 'Edit Time',          icon: 'person', stat: 'editTimeUsers' },
    { id: 'homeworkchecker',    label: 'HW Checker',         icon: 'person', stat: 'homeworkCheckerUsers' },
    { id: 'focusforgoogledocs', label: 'Focus',              icon: 'person', stat: 'focusUsers' },
    { id: 'buseroo',            label: 'Buseroo',            icon: 'search', stat: 'buserooSearches' },
    { id: 'shanghaidictionary', label: 'ShanghaiDictionary', icon: 'search', stat: 'shanghaiDictionarySearches', change: false },
    { id: 'wasian',             label: 'Wasian.io',          icon: 'eye',    stat: 'wasianVisitors' },

    // Not on the board yet. These two have stats and only need uncommenting:
    // { id: 'shirtocracy',           label: 'Shirtocracy',           icon: 'tshirt', stat: 'shirtocracyOrders' },
    // { id: 'memorizethepresidents', label: 'MemorizeThePresidents', icon: 'eye',    stat: 'memorizeThePresidentsVisitors' },
    // SimpleBookshelf, SimpleHealth, MorseBench and TechMap first need a stat in sources.ts.
];

// Plain text because it is trivial to parse in C++. One line per row:
//   id=value,diff,icon,label
// value = the stat right now, diff = its change over the last 7 days.
// Either is left empty when unknown or hidden, e.g. "shanghaidictionary=95997,,search,ShanghaiDictionary".
export async function GET() {
    const [now, weekAgo] = await Promise.all([getLiveStats(), getWeekAgoStats()]);
    const diff = diffStats(now, weekAgo);

    const lines = ROWS.map(({ id, label, icon, stat, change }) => {
        const shownChange = change === false ? null : diff[stat];
        return `${id}=${now[stat] ?? ''},${shownChange ?? ''},${icon},${label}`;
    });

    return new Response(lines.join('\n'), {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', ...LIVE_CACHE_HEADERS },
    });
}
