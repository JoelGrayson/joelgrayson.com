"use client"

import * as React from "react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Point, Series } from "./loadData";

const DAY_MS = 24 * 60 * 60 * 1000;

// A stat's color goes by its position on the board, so it stays the same whichever
// other stats are shown
const COLORS = ['#00b894', '#f47230', '#257de0', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];

const GROUPS = {
  main: {
    name: 'Main',
    title: 'Software Weekly Users',
    description: 'This chart shows how many people are using each software each week.',
  },
  all: {
    name: 'All',
    title: 'Joelesque Empire Board',
    description: 'Every number on the Joelesque Empire Board, over time.',
  },
  custom: {
    name: 'Custom',
    title: 'Joelesque Empire Board',
    description: 'Check the stats you want to see.',
  },
};
type Group = keyof typeof GROUPS;

// What is checked under Custom until you change it, and where the browser remembers
// your changes
const PICKED_BY_DEFAULT = ['editTimeUsers'];
const PICKED_STORAGE_KEY = '/stats/timeline:custom';

const TIME_RANGES = [
  { value: 'All Time', label: 'All Time' },
  { value: '365d', label: 'Last 12 months' },
  { value: '90d', label: 'Last 3 months' },
  { value: '30d', label: 'Last 30 days' },
];


export default function Component({ series, points, height=400 }: { series: Series[]; points: Point[]; height?: number }) {
  const [group, setGroup] = React.useState<Group>('main');
  const [picked, setPicked] = React.useState<string[]>(PICKED_BY_DEFAULT); // keys of the stats checked under Custom
  const [timeRange, setTimeRange] = React.useState<string>('All Time');

  const colors = Object.fromEntries(series.map(({ key }, i) => [key, COLORS[i % COLORS.length]]));
  const shown = series.filter(s =>
    group==='main' ? s.main
    : group==='all' ? true
    : picked.includes(s.key)
  );

  // Custom's checkmarks are remembered between visits
  React.useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PICKED_STORAGE_KEY) ?? 'null');
      if (Array.isArray(saved))
        setPicked(saved);
    } catch { /* nothing usable saved */ }
  }, []);

  function pick(keys: string[]) {
    setPicked(keys);
    try { localStorage.setItem(PICKED_STORAGE_KEY, JSON.stringify(keys)); } catch { /* e.g. private browsing */ }
  }

  // The days in the time range on which a shown stat has a value, so the chart starts
  // where its lines do
  const since = timeRange==='All Time' ? 0 : Date.now()-Number(timeRange.slice(0, -1))*DAY_MS;
  const data = points.filter(point => point.t>=since && shown.some(s => point[s.key]!=null));
  const { ticks, format } = xTicks(data[0]?.t ?? 0, data.at(-1)?.t ?? 0);

  const chartConfig: ChartConfig = Object.fromEntries(series.map(s => [s.key, { label: s.label, color: colors[s.key] }]));

  return (
    <Card className="no-animation" style={{
      height: height+200
    }}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
        <div className="grid flex-1 gap-1 text-center sm:text-left">
          <CardTitle>{GROUPS[group].title}</CardTitle>
          <CardDescription>
            {GROUPS[group].description}
          </CardDescription>
        </div>

        {/* Main | All | Custom */}
        <div role="group" aria-label="Which stats to show" className="flex rounded-lg border p-0.5 text-sm">
          {(Object.keys(GROUPS) as Group[]).map(g => (
            <button
              key={g}
              aria-pressed={group===g}
              onClick={() => setGroup(g)}
              className={`unstyled rounded-md px-3 py-1 ${group===g ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {GROUPS[g].name}
            </button>
          ))}
        </div>

        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger
            className="unstyled w-[160px] rounded-lg"
            aria-label="Time range"
          >
            <SelectValue placeholder="All Time" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {TIME_RANGES.map(({ value, label }) => (
              <SelectItem key={value} value={value} className="rounded-lg">
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto w-full"
          style={{
            height
          }}
        >
          <LineChart data={data}>
            <CartesianGrid vertical={false} />
            <YAxis tickFormatter={(value: number) => value.toLocaleString()} />
            <XAxis
              dataKey="t"
              type="number"
              scale="time"
              domain={['dataMin', 'dataMax']}
              ticks={ticks}
              tickFormatter={format}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) => new Date(payload[0].payload.t).toLocaleDateString('en-US', {
                    timeZone: 'UTC',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                  indicator="dot"
                  // Users of different software add up. Searches and visitors don't.
                  footer={group==='main' && shown.length>1 ? payload => (
                    <div className="flex justify-between" style={{
                      marginLeft: 18,
                      borderTop: '2px solid #ccc',
                      paddingTop: 3,
                    }}>
                      <span className="text-muted-foreground">Total:</span>
                      <span className="font-mono font-medium tabular-nums text-foreground">
                        {payload.reduce((sum, item) => sum+(Number(item.value) || 0), 0).toLocaleString()}
                      </span>
                    </div>
                  ) : undefined}
                />
              }
            />
            {shown.map(s => (
              <Line
                key={s.key}
                dataKey={s.key}
                type="monotone"
                stroke={colors[s.key]}
                strokeWidth={2}
                dot={false}
                connectNulls
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ChartContainer>

        {/* The legend. Under Custom it lists every stat with a checkbox. */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-3 text-xs">
          {group==='custom' ? series.map(s => {
            const checked = picked.includes(s.key);
            return (
              <button
                key={s.key}
                role="checkbox"
                aria-checked={checked}
                onClick={() => pick(checked ? picked.filter(k => k!==s.key) : [...picked, s.key])}
                className={`unstyled flex items-center gap-1.5 rounded-md py-1 ${checked ? '' : 'text-muted-foreground'}`}
              >
                <span
                  className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border-[1.5px]"
                  style={{
                    borderColor: colors[s.key],
                    backgroundColor: checked ? colors[s.key] : 'transparent',
                  }}
                >
                  {checked && (
                    <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M2.5 6.5l2.5 2.5 4.5-5.5" />
                    </svg>
                  )}
                </span>
                {s.label}
              </button>
            );
          }) : shown.map(s => (
            <div key={s.key} className="flex items-center gap-1.5 py-1">
              <span className="h-2 w-2 shrink-0 rounded-[2px]" style={{ backgroundColor: colors[s.key] }} />
              {s.label}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}


// Where the date axis gets its labels: at the start of every year, every month or every
// week, whichever suits how much time the chart covers
function xTicks(from: number, to: number): { ticks: number[]; format: (t: number) => string } {
  const span = to-from;
  const first = new Date(from);
  const date = (options: Intl.DateTimeFormatOptions) => (t: number) => new Date(t).toLocaleDateString('en-US', { timeZone: 'UTC', ...options });
  const ticks: number[] = [];

  if (!to) // nothing to show
    return { ticks, format: String };

  if (span>550*DAY_MS) {
    for (let year=first.getUTCFullYear(); Date.UTC(year, 0)<=to; year++)
      ticks.push(Date.UTC(year, 0));
    return { ticks: ticks.filter(t => t>=from), format: date({ year: 'numeric' }) };
  }

  if (span>60*DAY_MS) {
    for (let month=first.getUTCMonth(); Date.UTC(first.getUTCFullYear(), month)<=to; month++)
      ticks.push(Date.UTC(first.getUTCFullYear(), month));
    return {
      ticks: ticks.filter(t => t>=from),
      format: t => new Date(t).getUTCMonth()===0 ? date({ month: 'short', year: 'numeric' })(t) : date({ month: 'short' })(t),
    };
  }

  for (let t=from; t<=to; t+=7*DAY_MS)
    ticks.push(t);
  return { ticks, format: date({ month: 'numeric', day: 'numeric' }) };
}
