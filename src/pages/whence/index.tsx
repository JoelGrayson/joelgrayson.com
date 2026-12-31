import Page from '@/components/page/DefaultPage';
import Image from 'next/image';
import Link from 'next/link';

const SCREENSHOTS = [
    'The contact list, sorted by date added, with each person\u2019s place beside their name',
    'A map of North America with a numbered dot for each area where contacts are from',
    'A contact\u2019s page, with their number, where they live, and a map of both places'
] as const;

export default function Whence() {
    return <Page bottomPadding seo={{
        title: 'Whence — See Where Your Contacts Are From',
        description: 'Whence is an iPhone app that shows where each of your contacts is from, on a map and in a list, using their address or their phone number\u2019s area code.'
    }}>
        <h1 className='mt-8 mb-2 text-center flex items-center justify-center gap-5 flex-wrap'>
            <Image alt='Whence logo' src='/image/whence/logo.png' width={60} height={60} className='rounded-xl' />
            Whence
        </h1>
        <p className='text-center max-w-2xl mx-auto'>
            Whence is an iPhone app that shows where each of your contacts is from. It reads the area code of their
            phone number, or their address if you have one saved, and puts everyone on a map.
        </p>

        <div className='mt-8 mb-10 flex gap-4 overflow-x-auto pb-4 px-2 snap-x snap-mandatory md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:snap-none md:max-w-3xl md:mx-auto'>
            {SCREENSHOTS.map((alt, i) => (
                <div key={alt} className='shrink-0 snap-center md:shrink'>
                    <Image
                        src={`/image/whence/screenshot-${i + 1}.jpg`}
                        alt={alt}
                        width={1206}
                        height={2622}
                        className='rounded-2xl w-[240px] md:w-full h-auto shadow-md'
                        sizes='(max-width: 768px) 240px, 33vw'
                    />
                </div>
            ))}
        </div>

        <hr />

        <h2 id='what-it-does'>What it does</h2>
        <ul className='list-disc ml-8'>
            <li><strong>A map of your contacts.</strong> Each dot shows how many people are from that area. Tap a dot to list them.</li>
            <li><strong>Find the person you just met.</strong> Sort by the date you added someone, newest first.</li>
            <li><strong>See who is near a city you are visiting.</strong> Search for a place, or sort the list by region.</li>
            <li><strong>More about each contact.</strong> The day you added them, who else you added that day, and roughly when their phone number was first given out.</li>
        </ul>

        <h3>How places are worked out</h3>
        <p>
            An area code shows where a phone number was first issued. Someone who moved and kept their number will
            still appear in their old area. When a contact has a street address saved, Whence places them at that
            address instead.
        </p>

        <hr />

        <h2 id='support'>Support</h2>
        <p>
            Is something wrong or confusing, or do you have an idea? In the app, open Settings and tap Send Feedback.
            You can also <Link href='/contact?referrer=whence'>get in touch here</Link>.
        </p>

        <hr />

        <h2 id='privacy'>Privacy</h2>
        <p>
            Your contacts stay on your iPhone. Whence has no accounts, no ads and no tracking. The one exception is
            street addresses, which are sent to Apple Maps to find where they are; you can turn that off in Settings.
            See more <Link href='/whence/privacy'>here</Link>.
        </p>

    </Page>;
}
