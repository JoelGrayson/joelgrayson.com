import { logoURL, type Company } from './companies';
import type { Check } from './useTechMapAccount';

export const buttonStyle='unstyled rounded-lg border border-solid border-gray-300 dark:border-gray-600 bg-transparent px-3 py-1 text-sm hover:bg-gray-100 dark:hover:bg-[#3a3a3a]';

export default function CompanyDetails({ company, check, onCheck, onUncheck, onClose }: {
    company: Company;
    check?: Check;
    onCheck: ()=>void;
    onUncheck: ()=>void;
    onClose: ()=>void;
}) {
    const directionsURL=`https://www.google.com/maps/dir/?${new URLSearchParams({ api: '1', destination: `${company.name}, ${company.address}` })}`;

    return <section aria-label={company.name} className='
        absolute bottom-6 left-3 right-3 md:right-auto md:w-[26rem] max-h-[42%] md:max-h-[50%] overflow-y-auto
        p-4 rounded-xl shadow-lg bg-white dark:bg-dark-bg-lighter leading-6
    '>
        <div className='flex items-center gap-2'>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoURL(company)} alt='' width={28} height={28} className='rounded' />
            <h2 className='m-0 text-lg font-semibold grow'>{company.name}</h2>
            <button type='button' aria-label='Close' onClick={onClose} className='unstyled border-0 bg-transparent px-2 text-xl leading-none'>×</button>
        </div>

        <p className='my-2 text-sm'>
            {company.address}
            {!company.isHeadquarters && <span className='text-gray-500 dark:text-gray-400'> · Office, not headquarters</span>}
        </p>

        <div className='flex flex-wrap gap-2 my-3'>
            {check
                ? <button type='button' onClick={onUncheck} className={buttonStyle}>Uncheck</button>
                : <button type='button' onClick={onCheck} className='unstyled rounded-lg border border-solid border-[#0a7d0a] bg-[#0a7d0a] text-white px-3 py-1 text-sm hover:opacity-90'>Mark as Visited</button>
            }
            <a href={directionsURL} target='_blank' rel='noreferrer' className={`${buttonStyle} no-underline text-inherit`}>Directions</a>
            {company.wikipediaSlug && <a href={`https://en.wikipedia.org/wiki/${encodeURIComponent(company.wikipediaSlug)}`} target='_blank' rel='noreferrer' className={`${buttonStyle} no-underline text-inherit`}>Wikipedia</a>}
        </div>

        {check && <p className='my-2 text-sm'>✓ Visited on {check.createdAt.toLocaleDateString(undefined, { dateStyle: 'medium' })}</p>}
        <p className='my-2 text-sm'>{company.description}</p>
    </section>;
}
