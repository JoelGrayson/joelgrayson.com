import { diffStats, getLiveStats, getWeekAgoStats, LIVE_CACHE_HEADERS } from '@/data/stats/live';
import { BOARD_ROWS } from '@/data/stats/board';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

// The board's rows are listed in src/data/stats/board.ts.
// Plain text because it is trivial to parse in C++. One line per row:
//   id=value,diff,icon,label
// value = the stat right now, diff = its change over the last 7 days.
// Either is left empty when unknown or hidden, e.g. "edittime=11629,,person,Edit Time".
export async function GET() {
    const [now, weekAgo] = await Promise.all([getLiveStats(), getWeekAgoStats()]);
    const diff = diffStats(now, weekAgo);

    const lines = BOARD_ROWS.map(({ id, label, icon, stat, change }) => {
        const shownChange = change === false ? null : diff[stat];
        return `${id}=${now[stat] ?? ''},${shownChange ?? ''},${icon},${label}`;
    });

    return new Response(lines.join('\n'), {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', ...LIVE_CACHE_HEADERS },
    });
}
