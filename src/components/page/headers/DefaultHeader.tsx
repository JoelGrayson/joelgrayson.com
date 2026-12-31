// Header DOMEls
import HeaderItem from './parts/HeaderItem';
import HeaderGroup from './parts/HeaderGroup';
import HeaderGroupItem from './parts/HeaderGroupItem';
import HeaderSubGroup from './parts/HeaderSubGroup';

import ViolinBow from './parts/ViolinBow';
import JThreeDots from './parts/JThreeDots';
import HeaderSubGroupItem from './parts/HeaderSubGroupItem';
import { LeafIcon } from '@/components/icons';

const homeBlogMobileWidth='m:w-16 m:text-center'; // Home and Blog are stacked on mobile, so they share a width

export default function DefaultHeader({ pathname='' }: { pathname?: string }) {
    return <header className={`
        ${/* Classname order: gradient, border, other */''}
        w-full
        border-solid border-b-[1px] border-black p-3
        bg-gradient-to-b from-[#fcd98b] to-[#faca62]
        dark:from-[#333] dark:to-[#1a1a1a]
        m:pb-0
    `}>
        <nav className='j_max-w mx-auto'>
            {/* Mobile: 3 columns. The middle one is as wide as the wider of Projects/Software so both buttons share a width; the side columns split the rest equally. */}
            <ul className='unstyled flex w-full j_container m:p-0 m:grid m:grid-cols-[1fr_auto_1fr] m:grid-rows-2'>
                {/* m:right-[4.5px] puts the circle's center (not the link box's) over the center of Contact */}
                <li className='m:order-3 m:flex m:justify-center m:relative m:bottom-[.3rem] m:right-[4.5px]'><JThreeDots /></li>
                
                <HeaderItem pathname={pathname} link='/' className='m:order-1' linkClassName={homeBlogMobileWidth}>Home</HeaderItem>

                <HeaderGroup pathname={pathname} title='Projects' link='/portfolio' className='m:order-2' pixelOffset={0}>
                    <HeaderGroupItem pathname={pathname} link='/combating-climate-change'>
                        <span style={{whiteSpace: 'nowrap', display: 'inline'}}>
                            Climate Change&nbsp;
                            <LeafIcon />
                        </span>
                    </HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='/nyc'>NYC Government</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='/research'>Research</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='/machines'>Machines</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='/art'>Art</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='/music'>
                        <span>Music &emsp;&nbsp;&nbsp;</span>
                        <div style={{
                            position: 'absolute',
                            right: -12,
                            bottom: -8,
                        }}>
                            <ViolinBow />
                        </div>
                    </HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='/slaphappy'>Slaphappy</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='/learn'>Learning Resources</HeaderGroupItem>
                </HeaderGroup>

                <HeaderGroup pathname={pathname} title='Software' link='/software' className='m:order-5' pixelOffset={1}>
                    <HeaderGroupItem pathname={pathname} link='https://apps.apple.com/us/app/edit-time/id6464405876?pt=126612879&ct=web'>Edit Time</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='https://chromewebstore.google.com/detail/focus-for-google-docs/djnloioaddlnmagobbcnjpppmbelfocf?utm_source=jgcom&utm_campaign=web&utm_medium=site?hl=en'>Focus for Google Docs</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='https://buseroo.com'>Buseroo</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='https://chromewebstore.google.com/detail/homework-checker-schoolog/aflepcmbhmafadnddmdippaajhjnmohj?utm_source=jgcom&utm_campaign=web&utm_medium=site'>Homework Checker</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='https://joelkit.com'>JoelKit</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='/techmap'>TechMap</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='/worderoo'>Worderoo</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='/readometer'>Readometer</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='https://lirongart.com'>Lirong Art</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='https://shanghaidictionary.com'>ShanghaiDictionary.com</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='https://shirtocracy.com'>Shirtocracy</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='https://memorizethepresidents.com'>MemorizeThePresidents.com</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='https://morsebench.com'>MorseBench.com</HeaderGroupItem>
                    <HeaderGroupItem pathname={pathname} link='https://wasian.io'>Wasian.io</HeaderGroupItem>
                    <HeaderSubGroup pathname={pathname} title='Tools'>
                        <HeaderSubGroupItem pathname={pathname} link='/software/drive-download-link-generator'>Drive Download Link Generator</HeaderSubGroupItem>
                        <HeaderSubGroupItem pathname={pathname} link='/learn/pi'>Memorize π</HeaderSubGroupItem>
                        <HeaderSubGroupItem pathname={pathname} link='/learn/number?name=tau'>Memorize τ</HeaderSubGroupItem>
                        <HeaderSubGroupItem pathname={pathname} link='/phasors'>Phasors</HeaderSubGroupItem>
                        <HeaderSubGroupItem pathname={pathname} link='/software/cite/mla'>MLA Citation Generator</HeaderSubGroupItem>
                        <HeaderSubGroupItem pathname={pathname} link='/zoom-timers'>Zoom Timers</HeaderSubGroupItem>
                        {/* <HeaderSubGroupItem pathname={pathname} link='/chess'>Chess</HeaderSubGroupItem> */}
                    </HeaderSubGroup>
                </HeaderGroup>

                <HeaderItem pathname={pathname} link='/blog' className='m:order-4' linkClassName={homeBlogMobileWidth}>Blog</HeaderItem>
                <HeaderItem pathname={pathname} link={`/contact?referrer=${pathname}`} className='m:order-6'>Contact</HeaderItem>
            </ul>
        </nav>
    </header>;
}

