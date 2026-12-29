import Page from '@/components/page/DefaultPage';
import Link from 'next/link';

const LAST_UPDATED = 'December 28, 2026';

export default function PushPalPrivacy() {
    return <Page bottomPadding seo={{
        title: 'PushPal — Privacy Policy',
        description: 'Privacy policy for the PushPal iPhone app. PushPal does not collect any data.'
    }}>
        <h1 className='mt-8 mb-2'>PushPal Privacy Policy</h1>
        <p><Link href='/pushpal'>PushPal</Link> is an iPhone app that counts your push-ups with the front camera.</p>

        <h3>The short version</h3>
        <p>
            PushPal does <strong>not collect, transmit, sell, or share any of your data</strong>.
            The camera is only used to count, your log stays on your device, and the app does not connect to the internet.
        </p>

        <h3>Camera</h3>
        <p>
            PushPal uses your iPhone&apos;s front camera to count push-ups. The camera image is analysed on your device,
            in the moment, to detect each rep. The app does not record video, does not take or save photos, and does not
            send camera images anywhere.
        </p>

        <h3>Data we store on your device</h3>
        <p>
            The sets you finish (the date, time, and number of push-ups) are saved on your device so you can see them in
            the log. This information is not sent to us or to anyone else. You can delete any set from the log, and
            deleting the app removes all of it.
        </p>

        <h3>Data we do not collect</h3>
        <ul className='list-disc ml-8'>
            <li>No personal information (name, email, phone, age, etc.).</li>
            <li>No account or login. There are no accounts.</li>
            <li>No photos, video, or camera images.</li>
            <li>No analytics, telemetry, crash reports, or usage tracking.</li>
            <li>No advertising identifiers and no ads.</li>
        </ul>

        <h3>Third parties</h3>
        <p>
            PushPal does not include any third-party code that collects data. It only uses Apple&apos;s own system
            frameworks, which run on your device.
        </p>

        <h3>Children</h3>
        <p>
            PushPal does not collect any data from anyone of any age.
        </p>

        <h3>Changes to this policy</h3>
        <p>
            If this policy changes, the &quot;last updated&quot; date below will change and the new policy will be
            available at this URL.
        </p>

        <h3>Contact</h3>
        <p>
            Questions? <Link href='/contact?referrer=pushpal'>Get in touch</Link>.
        </p>

        <p className='text-sm'><em>Last updated: {LAST_UPDATED}</em></p>

    </Page>;
}
