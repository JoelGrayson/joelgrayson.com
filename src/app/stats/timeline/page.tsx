import Component from './ClientComponent';
import { loadData } from './loadData';

export const dynamic = 'force-dynamic';

export default async function StatsTimeline() {
    const { series, points } = await loadData();

    return <div>
        <Component series={series} points={points} />
    </div>;
}
