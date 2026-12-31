import Page from '@/components/page/DefaultPage';
import Image from 'next/image';
import Link from 'next/link';

const SCREENSHOTS = [
    { file: 'on-the-floor', alt: 'Put your phone on the floor: someone doing push-ups over a phone', wide: true },
    { file: 'private', alt: 'Private: no video is stored or sent, and counting happens on your phone', wide: true },
    { file: 'habit', alt: 'Keep track of your push-up habit: the log after three days of push-ups', wide: true },
    { file: 'screenshot-2', alt: 'Up, with the count at 2', wide: false },
    { file: 'screenshot-3', alt: 'Down at the bottom of a push-up, with the count at 3', wide: false },
    { file: 'screenshot-4', alt: 'Back up, with the count at 3', wide: false },
    { file: 'log', alt: 'The log of finished sets', wide: false }
] as const;

export default function PushPal() {
    return <Page bottomPadding seo={{
        title: 'PushPal — Push-Up Counter',
        description: 'PushPal is an iPhone app that counts your push-ups with the front camera.'
    }}>
        <h1 className='mt-8 mb-2 text-center flex items-center justify-center gap-5 flex-wrap'>
            <Image alt='PushPal logo' src='/image/pushpal/logo.png' width={60} height={60} className='rounded-xl' />
            PushPal
        </h1>
        <p className='text-center max-w-2xl mx-auto'>
            PushPal is an iPhone app that counts your push-ups. Lay your phone on the floor with the screen facing up,
            tap Begin, and do push-ups over it. The number goes up with every rep.
        </p>

        {/* A swipeable strip on phones; on wider screens, three captioned images above four app screens */}
        <div className='mt-8 mb-10 flex gap-4 overflow-x-auto pb-4 px-2 snap-x snap-mandatory md:grid md:grid-cols-12 md:gap-4 md:overflow-visible md:snap-none'>
            {SCREENSHOTS.map(({ file, alt, wide }) => (
                <div key={file} className={`shrink-0 snap-center md:shrink ${wide ? 'md:col-span-4' : 'md:col-span-3'}`}>
                    <Image
                        src={`/image/pushpal/${file}.jpg`}
                        alt={alt}
                        width={1290}
                        height={2796}
                        className='rounded-2xl w-[240px] md:w-full h-auto shadow-md'
                        sizes='240px'
                    />
                </div>
            ))}
        </div>

        <hr />

        <h2 id='how-it-works'>How it works</h2>
        <ol className='list-decimal ml-8'>
            <li>Put the phone on the floor under your chest, with the screen facing up.</li>
            <li>Tap Begin.</li>
            <li>Do your push-ups. Each one is counted as you push back up.</li>
            <li>Tap the number to finish. The set is saved to your log.</li>
        </ol>
        <p>Swipe left to see the log: every set you&apos;ve done, grouped by day, with today&apos;s total and your all-time total.</p>

        <h3>Tips for a good count</h3>
        <ul className='list-disc ml-8'>
            <li>Use a room with normal lighting.</li>
            <li>Keep the phone still on the floor.</li>
            <li>Go all the way down on each rep.</li>
        </ul>

        <hr />

        <h2 id='support'>Support</h2>
        <p>
            Is something not working, or is the count off? <Link href='/contact?referrer=pushpal'>Get in touch</Link> and
            say what happened.
        </p>

        <hr />

        <h2 id='privacy'>Privacy</h2>
        <p>
            PushPal does <strong>not collect, transmit, sell, or share any of your data</strong>.
            The camera is only used to count, your log stays on your device, and the app does not connect to the internet.
            See more <Link href='/pushpal/privacy'>here</Link>.
        </p>

    </Page>;
}
