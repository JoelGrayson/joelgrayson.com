import { useCallback, useEffect, useMemo, useState } from 'react';
import { APIProvider, Map as GoogleMap, useMap } from '@vis.gl/react-google-maps';
import CompanyDetails, { buttonStyle } from './CompanyDetails';
import CompanyMarkers from './CompanyMarkers';
import { logoURL, REGIONS, type Company, type RegionCode } from './companies';
import useTechMapAccount from './useTechMapAccount';

export default function TechMapApp({ companies }: { companies: Company[] }) {
    return <APIProvider apiKey={process.env.NEXT_PUBLIC_TECHMAP_API_KEY as string}>
        <TechMap companies={companies} />
    </APIProvider>;
}

function TechMap({ companies }: { companies: Company[] }) {
    const { user, isLoading, checks, error, addCheck, removeCheck, signIn, signOut }=useTechMapAccount();
    const [region, setRegion]=useState<RegionCode>('bay-area');
    const [searchText, setSearchText]=useState('');
    const [onlyHeadquarters, setOnlyHeadquarters]=useState(false);
    const [selected, setSelected]=useState<Company | null>(null);
    const [mobileTab, setMobileTab]=useState<'map' | 'list'>('map');
    const map=useMap();

    const visitedIds=useMemo(()=>new Set(checks.map(check=>check.companyId)), [checks]);
    const inRegion=useMemo(()=>companies.filter(company=>region==='all' || company.region===region), [companies, region]);
    const shown=useMemo(()=>{
        const search=searchText.trim().toLowerCase();
        return inRegion.filter(company=>
            (!onlyHeadquarters || company.isHeadquarters)
            && company.name.toLowerCase().includes(search)
        );
    }, [inRegion, onlyHeadquarters, searchText]);
    const visited=shown.filter(company=>visitedIds.has(company.id));
    const notVisited=shown.filter(company=>!visitedIds.has(company.id));

    // Show the whole region when it changes
    useEffect(()=>{
        if (!map || !inRegion.length) return;
        const bounds=new google.maps.LatLngBounds();
        inRegion.forEach(company=>bounds.extend(company));
        map.fitBounds(bounds, 40);
    }, [map, inRegion]);

    const selectFromList=useCallback((company: Company)=>{
        setSelected(company);
        setMobileTab('map');
        map?.setZoom(16);
        map?.panTo(company);
    }, [map]);

    const renderList=(title: string, companies: Company[])=><section>
        <h2 className='text-base font-semibold mt-4 mb-1 px-3'>{title} ({companies.length})</h2>
        <ul className='unstyled list-none p-0 m-0'>
            {companies.map(company=><li key={company.id} className='m-0 p-0'>
                <button type='button' onClick={()=>selectFromList(company)} className={`
                    unstyled w-full flex items-center gap-3 px-3 py-2 border-0 text-left text-sm
                    hover:bg-gray-100 dark:hover:bg-[#3a3a3a]
                    ${selected?.id===company.id ? 'bg-gray-100 dark:bg-[#3a3a3a]' : 'bg-transparent'}
                `}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={logoURL(company)} alt='' width={22} height={22} loading='lazy' className='rounded' />
                    {company.name}
                </button>
            </li>)}
        </ul>
    </section>;

    return <div className='flex flex-col md:flex-row h-[calc(100dvh-77px)] m:h-[calc(100dvh-117px)] min-h-[28rem]'>
        <div className='flex md:hidden' role='group' aria-label='View'>
            {(['map', 'list'] as const).map(tab=><button
                key={tab}
                type='button'
                aria-pressed={mobileTab===tab}
                onClick={()=>setMobileTab(tab)}
                className={`unstyled grow py-2 border-0 border-b-2 border-solid bg-transparent capitalize ${mobileTab===tab ? 'border-[#F9C44D] font-semibold' : 'border-transparent'}`}
            >{tab}</button>)}
        </div>

        <aside className={`${mobileTab==='list' ? 'flex' : 'hidden'} md:flex flex-col min-h-0 grow md:grow-0 md:w-80 md:shrink-0 bg-white dark:bg-dark-bg-lighter md:border-0 md:border-r md:border-solid border-gray-300 dark:border-gray-700`}>
            <div className='p-3 flex flex-col gap-3'>
                <h1 className='text-2xl m-0 p-0'>TechMap</h1>
                <input
                    type='search'
                    aria-label='Search companies'
                    placeholder='Search companies'
                    value={searchText}
                    onChange={e=>setSearchText(e.target.value)}
                    className='w-full rounded-lg border border-solid border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2 text-base'
                />
                <div className='flex gap-1' role='group' aria-label='Region'>
                    {REGIONS.map(({ code, name })=><button
                        key={code}
                        type='button'
                        aria-pressed={region===code}
                        onClick={()=>{
                            setRegion(code);
                            setSelected(null);
                        }}
                        className={`unstyled rounded-lg border-0 px-2 py-1 text-sm ${region===code ? 'bg-[#F9C44D] text-black' : 'bg-gray-100 dark:bg-[#3a3a3a]'}`}
                    >{name}</button>)}
                </div>
                <label className='flex items-center gap-2 text-sm'>
                    <input type='checkbox' checked={onlyHeadquarters} onChange={e=>setOnlyHeadquarters(e.target.checked)} />
                    Only show headquarters
                </label>
            </div>

            <div className='grow overflow-y-auto min-h-0'>
                {!shown.length && <p className='px-3 text-sm'>No companies match.</p>}
                {visited.length>0 && renderList('Visited', visited)}
                {notVisited.length>0 && renderList('Not Visited Yet', notVisited)}
            </div>

            <div className='p-3 text-sm border-0 border-t border-solid border-gray-300 dark:border-gray-700'>
                {!isLoading && (user && !user.isAnonymous
                    ? <div className='flex items-center justify-between gap-2'>
                        <span className='truncate'>{user.email}</span>
                        <button type='button' onClick={signOut} className={buttonStyle}>Sign Out</button>
                    </div>
                    : <>
                        <p className='mt-0 mb-2 leading-5'>Sign in to save the companies you visit and sync them with the app.</p>
                        <button type='button' onClick={signIn} className={buttonStyle}>Continue with Google</button>
                    </>
                )}
                <a className='block mt-2' href='https://apps.apple.com/us/app/techmap/id6748248815?pt=126612879&ct=web' target='_blank' rel='noreferrer'>Get the iPhone and iPad app</a>
            </div>
        </aside>

        <div className={`${mobileTab==='map' ? 'block' : 'hidden'} md:block relative grow min-h-0`}>
            <GoogleMap
                defaultCenter={{ lat: 37.6, lng: -122.2 }}
                defaultZoom={10}
                colorScheme='FOLLOW_SYSTEM'
                gestureHandling='greedy'
                clickableIcons={false}
                streetViewControl={false}
                mapTypeControl={false}
                fullscreenControl={false}
                onClick={()=>setSelected(null)}
            />
            <CompanyMarkers companies={shown} visitedIds={visitedIds} selectedId={selected?.id} onSelect={setSelected} />
            {selected && <CompanyDetails
                company={selected}
                check={checks.find(check=>check.companyId===selected.id)}
                onCheck={()=>addCheck(selected.id)}
                onUncheck={()=>removeCheck(selected.id)}
                onClose={()=>setSelected(null)}
            />}
        </div>

        {error && <p role='alert' className='fixed top-24 left-1/2 -translate-x-1/2 z-50 m-0 px-4 py-2 rounded-lg bg-red-700 text-white text-sm'>{error}</p>}
    </div>;
}
