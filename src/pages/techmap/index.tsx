import type { GetStaticProps } from 'next';
import SafariDownloadAppPopup from '@/components/global/SafariDownloadAppPopup';
import BlankPage from '@/components/page/BlankPage';
import Header from '@/components/page/headers/DefaultHeader';
import { fetchCompanies, type Company } from '@/components/by-page/techmap/companies';
import TechMapApp from '@/components/by-page/techmap/TechMapApp';

export default function TechMapPage({ companies }: { companies: Company[] }) {
    return <>
        <Header pathname='/techmap' />
        <BlankPage noPadding seo={{
            title: 'TechMap',
            description: 'A map of notable tech companies in the Bay Area, NYC, and Seattle. Check off the ones you visit.',
            og: { image: '/image/software/techmap/logo.png' }
        }}>
            <SafariDownloadAppPopup url='https://apps.apple.com/us/app/techmap/id6748248815?pt=126612879&ct=web' />
            <TechMapApp companies={companies} />
        </BlankPage>
    </>;
}

export const getStaticProps: GetStaticProps<{ companies: Company[] }>=async ()=>{
    try {
        return { props: { companies: await fetchCompanies() }, revalidate: 60*60 };
    } catch (error) {
        // While the site is running, throwing keeps showing the last page that worked.
        // While building there isn't one, and TechMap shouldn't stop the whole site from deploying, so retry soon after.
        if (process.env.NEXT_PHASE!=='phase-production-build') throw error;
        console.error(error);
        return { props: { companies: [] }, revalidate: 60 };
    }
};
