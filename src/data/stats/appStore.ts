import env from '@/helpers/env';
import jwt from 'jsonwebtoken';
import { gunzipSync } from 'zlib';

// All-time first-time downloads of my App Store apps, from the App Store Connect Sales
// Reports API.
//
// Apple publishes one report per day, month, and year, and each report covers every app.
// So the totals are the sum of
//   one YEARLY report for every finished year
// + one MONTHLY report for every finished month of this year
// + one DAILY report for every day of this month
// which is about 45 small requests made in parallel (~1 second).
//
// A report that isn't published yet (the yearly one in early January, the monthly one in
// the first days of a month) is replaced by the smaller reports that make it up. Daily
// reports lag a day or two, so the totals do too.

export const EDIT_TIME = 'com.joelgrayson.Edit-Time'; // Mac
export const BUSEROO = 'com.joelgrayson.Buseroo'; // iPhone, iPad, and Mac

const FIRST_YEAR = 2024; // Apple has no sales reports for my account before this

// Only first-time downloads count, so nobody is counted twice. Apple's product types:
//   first-time download   F1 (Mac), 1F (universal iPhone/iPad), 1 (iPhone), 1T (iPad)
//   redownload            F3, 3F, 3, 3T (same account, e.g. on a new device)
//   update                F7, 7F, 7, 7T
// Edit Time rows of the Stats table from before 2026 originally held App Store Connect's
// "Total Downloads" (which includes redownloads). They were converted to this count by
// estimate, because Apple only keeps yearly totals that far back.
const FIRST_TIME_DOWNLOAD = ['F1', '1F', '1', '1T'];

type Downloads = Record<string, number>; // SKU -> first-time downloads

// All-time first-time downloads of one app
export default async function getAppStoreDownloads(sku: string): Promise<number> {
    return (await getAllDownloads())[sku] ?? 0;
}

// Every app comes out of the same reports, so asking for several apps at once (as the live
// stats do) shares one round of requests.
const SHARE_FOR_MS = 60_000;
let shared: { downloads: Promise<Downloads>; at: number } | null = null;

function getAllDownloads(): Promise<Downloads> {
    if (shared && Date.now() - shared.at < SHARE_FOR_MS)
        return shared.downloads;

    const mine = { downloads: fetchAllDownloads(), at: Date.now() };
    shared = mine;
    mine.downloads.catch(() => { // don't keep a failure around
        if (shared === mine)
            shared = null;
    });
    return mine.downloads;
}

async function fetchAllDownloads(): Promise<Downloads> {
    const token = makeToken();
    const now = new Date();
    const thisYear = now.getUTCFullYear();
    const thisMonth = now.getUTCMonth() + 1;

    const parts: Promise<Downloads>[] = [];
    for (let year = FIRST_YEAR; year < thisYear; year++)
        parts.push(downloadsInYear(token, year));
    for (let month = 1; month < thisMonth; month++)
        parts.push(downloadsInMonth(token, thisYear, month));
    for (let day = 1; day <= now.getUTCDate(); day++)
        parts.push(downloadsOnDay(token, thisYear, thisMonth, day));

    return add(await Promise.all(parts));
}

async function downloadsInYear(token: string, year: number): Promise<Downloads> {
    const downloads = await fetchReport(token, 'YEARLY', `${year}`);
    if (downloads !== null)
        return downloads;

    const months = Array.from({ length: 12 }, (_, i) => downloadsInMonth(token, year, i + 1));
    return add(await Promise.all(months));
}

async function downloadsInMonth(token: string, year: number, month: number): Promise<Downloads> {
    const downloads = await fetchReport(token, 'MONTHLY', `${year}-${pad(month)}`);
    if (downloads !== null)
        return downloads;

    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const days = Array.from({ length: daysInMonth }, (_, i) => downloadsOnDay(token, year, month, i + 1));
    return add(await Promise.all(days));
}

async function downloadsOnDay(token: string, year: number, month: number, day: number): Promise<Downloads> {
    // No daily report means no downloads that day, or that it isn't published yet
    return await fetchReport(token, 'DAILY', `${year}-${pad(month)}-${pad(day)}`) ?? {};
}

// Downloads in one report, or null if Apple has no report for that period.
// Throws on any other failure so that a partial total is never mistaken for the real one.
async function fetchReport(token: string, frequency: 'YEARLY' | 'MONTHLY' | 'DAILY', reportDate: string): Promise<Downloads | null> {
    const url = new URL('https://api.appstoreconnect.apple.com/v1/salesReports');
    url.searchParams.append('filter[frequency]', frequency);
    url.searchParams.append('filter[reportDate]', reportDate);
    url.searchParams.append('filter[reportSubType]', 'SUMMARY');
    url.searchParams.append('filter[reportType]', 'SALES');
    url.searchParams.append('filter[vendorNumber]', env.APP_STORE_CONNECT_VENDOR_NUMBER);

    const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(8_000),
    });
    if (res.status === 404) // no report for that period
        return null;
    if (!res.ok) // includes 410, a period older than Apple keeps reports of that size
        throw new Error(`App Store Connect responded ${res.status} for the ${frequency} ${reportDate} report`);

    // Reports are gzipped tab-separated tables with a header row
    const rows = gunzipSync(Buffer.from(await res.arrayBuffer())).toString('utf-8').trim().split('\n');
    const header = rows[0].split('\t');
    const sku = header.indexOf('SKU');
    const type = header.indexOf('Product Type Identifier');
    const units = header.indexOf('Units');
    if (sku === -1 || type === -1 || units === -1)
        throw new Error(`Unexpected columns in the ${frequency} ${reportDate} report`);

    const downloads: Downloads = {};
    for (const row of rows.slice(1)) {
        const cells = row.split('\t');
        if (FIRST_TIME_DOWNLOAD.includes(cells[type]))
            downloads[cells[sku]] = (downloads[cells[sku]] ?? 0) + parseInt(cells[units] || '0', 10);
    }
    return downloads;
}

function add(parts: Downloads[]): Downloads {
    const total: Downloads = {};
    for (const part of parts)
        for (const [sku, n] of Object.entries(part))
            total[sku] = (total[sku] ?? 0) + n;
    return total;
}

function makeToken() {
    const now = Math.floor(Date.now() / 1000);
    return jwt.sign(
        {
            iss: env.APP_STORE_CONNECT_ISSUER_ID,
            iat: now,
            exp: now + 60 * 19, // Apple allows at most 20 minutes
            aud: 'appstoreconnect-v1',
        },
        env.APP_STORE_CONNECT_KEY.replaceAll('$', '\n'), // stored with $ in place of newlines
        {
            algorithm: 'ES256', // not jsonwebtoken's default
            header: { alg: 'ES256', kid: env.APP_STORE_CONNECT_API_KEY_ID, typ: 'JWT' },
        },
    );
}

function pad(n: number) {
    return String(n).padStart(2, '0');
}
