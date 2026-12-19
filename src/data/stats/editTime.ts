import env from '@/helpers/env';
import jwt from 'jsonwebtoken';
import { gunzipSync } from 'zlib';

// Edit Time's all-time first-time downloads, from the App Store Connect Sales Reports API.
//
// Apple publishes one report per day, month, and year, so the total is the sum of
//   one YEARLY report for every finished year
// + one MONTHLY report for every finished month of this year
// + one DAILY report for every day of this month
// which is about 45 small requests made in parallel (~1 second).
//
// A report that isn't published yet (the yearly one in early January, the monthly one in
// the first days of a month) is replaced by the smaller reports that make it up. Daily
// reports lag a day or two, so the total does too.

const SKU = 'com.joelgrayson.Edit-Time';
const FIRST_YEAR = 2024; // Apple has no sales reports for Edit Time before this

// Only first-time downloads count, so nobody is counted twice. Apple's product types:
// F1 = first-time download, F3 = redownload (same account, e.g. on a new Mac), F7 = update.
// Rows of the Stats table from before 2026 originally held App Store Connect's "Total
// Downloads" (which includes redownloads). They were converted to this count by estimate,
// because Apple only keeps yearly totals that far back.
const FIRST_TIME_DOWNLOAD = 'F1';

export default async function getEditTimeDownloads(): Promise<number> {
    const token = makeToken();
    const now = new Date();
    const thisYear = now.getUTCFullYear();
    const thisMonth = now.getUTCMonth() + 1;

    const parts: Promise<number>[] = [];
    for (let year = FIRST_YEAR; year < thisYear; year++)
        parts.push(downloadsInYear(token, year));
    for (let month = 1; month < thisMonth; month++)
        parts.push(downloadsInMonth(token, thisYear, month));
    for (let day = 1; day <= now.getUTCDate(); day++)
        parts.push(downloadsOnDay(token, thisYear, thisMonth, day));

    return (await Promise.all(parts)).reduce((sum, n) => sum + n, 0);
}

async function downloadsInYear(token: string, year: number): Promise<number> {
    const downloads = await fetchReport(token, 'YEARLY', `${year}`);
    if (downloads !== null)
        return downloads;

    const months = Array.from({ length: 12 }, (_, i) => downloadsInMonth(token, year, i + 1));
    return (await Promise.all(months)).reduce((sum, n) => sum + n, 0);
}

async function downloadsInMonth(token: string, year: number, month: number): Promise<number> {
    const downloads = await fetchReport(token, 'MONTHLY', `${year}-${pad(month)}`);
    if (downloads !== null)
        return downloads;

    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const days = Array.from({ length: daysInMonth }, (_, i) => downloadsOnDay(token, year, month, i + 1));
    return (await Promise.all(days)).reduce((sum, n) => sum + n, 0);
}

async function downloadsOnDay(token: string, year: number, month: number, day: number): Promise<number> {
    // No daily report means no downloads that day, or that it isn't published yet
    return await fetchReport(token, 'DAILY', `${year}-${pad(month)}-${pad(day)}`) ?? 0;
}

// Downloads in one report, or null if Apple has no report for that period.
// Throws on any other failure so that a partial total is never mistaken for the real one.
async function fetchReport(token: string, frequency: 'YEARLY' | 'MONTHLY' | 'DAILY', reportDate: string): Promise<number | null> {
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

    return rows.slice(1)
        .map(row => row.split('\t'))
        .filter(cells => cells[sku] === SKU && cells[type] === FIRST_TIME_DOWNLOAD)
        .reduce((sum, cells) => sum + parseInt(cells[units] || '0', 10), 0);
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
