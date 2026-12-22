// What the Joelesque Empire Board (an ESP32 with an e-ink screen) shows.
// The board draws these rows top to bottom, so changing the board's lineup only takes
// editing this list. No reflashing. /stats/timeline charts the same rows under "All".
//   label   keep it short and ASCII: the board shrinks long labels, but has little room
//   icon    one of the bitmaps in the firmware's icons.h
//   stat    a key of SOURCES in ./sources.ts
//   change  false hides the 7-day change for that row

import type { StatKey } from './sources';

export type BoardRow = { id: string; label: string; icon: 'person' | 'search' | 'eye' | 'tshirt'; stat: StatKey; change?: false };

export const BOARD_ROWS: BoardRow[] = [
    { id: 'edittime',           label: 'Edit Time',          icon: 'person', stat: 'editTimeUsers' },
    { id: 'homeworkchecker',    label: 'HW Checker',         icon: 'person', stat: 'homeworkCheckerUsers' },
    { id: 'focusforgoogledocs', label: 'Focus',              icon: 'person', stat: 'focusUsers' },
    { id: 'buseroo',            label: 'Buseroo',            icon: 'search', stat: 'buserooSearches' },
    { id: 'shanghaidictionary', label: 'ShanghaiDictionary', icon: 'search', stat: 'shanghaiDictionarySearches' },
    { id: 'wasian',             label: 'Wasian.io',          icon: 'eye',    stat: 'wasianVisitors' },

    // Not on the board yet. These two have stats and only need uncommenting:
    // { id: 'shirtocracy',           label: 'Shirtocracy',           icon: 'tshirt', stat: 'shirtocracyOrders' },
    // { id: 'memorizethepresidents', label: 'MemorizeThePresidents', icon: 'eye',    stat: 'memorizeThePresidentsVisitors' },
    // SimpleBookshelf, SimpleHealth, MorseBench and TechMap first need a stat in sources.ts.
];
