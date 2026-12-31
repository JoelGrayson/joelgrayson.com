import Page from '@/components/page/DefaultPage';
import Link from 'next/link';

const LAST_UPDATED = 'December 30, 2026';

export default function WhencePrivacy() {
    return <Page bottomPadding seo={{
        title: 'Whence — Privacy Policy',
        description: 'Privacy policy for the Whence iPhone app. Your contacts stay on your iPhone.'
    }}>
        <h1 className='mt-8 mb-2'>Whence Privacy Policy</h1>
        <p><Link href='/whence'>Whence</Link> is an iPhone app that shows where each of your contacts is from, on a map and in a list.</p>

        <h3>The short version</h3>
        <p>
            <strong>Your contacts stay on your iPhone.</strong> Whence does not upload your contacts, has no accounts,
            and has no ads, analytics or tracking. Two things can leave your device, and both are described below:
            street addresses that are looked up with Apple Maps, and feedback you choose to send.
        </p>

        <h3>Your contacts</h3>
        <p>
            With your permission, Whence reads your contacts to show each person&apos;s name, photo, phone numbers and
            addresses, and to work out where they are from. This happens on your device. Your contacts are not sent to
            us or to anyone else, apart from the address lookup below. If you give Whence access to only some of your
            contacts, it sees only those. You can change or remove access at any time in the iPhone&apos;s Settings app.
        </p>

        <h3>Address lookup with Apple Maps</h3>
        <p>
            When a contact has a street address saved, Whence asks Apple Maps where that address is so it can pin it
            on the map. Only the address is sent, not the contact&apos;s name or number, and each address is looked up
            once and then remembered on your device. Apple handles these requests under its own privacy policy. You can
            turn this off in Whence&apos;s Settings (&quot;Locate Addresses with Apple Maps&quot;); addresses are then
            placed only roughly, and nothing is sent.
        </p>

        <h3>Feedback you send</h3>
        <p>
            If you tap Send Feedback in Settings, the message you write is sent to joelgrayson.com, along with your
            email address if you choose to add one, and the version of the app and of iOS you are using. It is stored
            and emailed to the developer, and is used only to read and reply to your feedback and to improve the app.
            Nothing from your contacts is included. Sending feedback is optional.
        </p>

        <h3>Other apps</h3>
        <p>
            The Message and Call buttons, and the buttons that open a day in your calendar, hand off to the Messages,
            Phone, Calendar or Google Calendar apps. What happens there is covered by those apps.
        </p>

        <h3>Data we do not collect</h3>
        <ul className='list-disc ml-8'>
            <li>No copy of your contacts, in whole or in part.</li>
            <li>No account or login. There are no accounts.</li>
            <li>No location data. Whence does not ask for your location.</li>
            <li>No analytics, telemetry, crash reports, or usage tracking.</li>
            <li>No advertising identifiers and no ads.</li>
        </ul>

        <h3>Third parties</h3>
        <p>
            Whence does not include any third-party code. It uses Apple&apos;s own system frameworks, including Apple
            Maps for the map and for the address lookup described above.
        </p>

        <h3>Children</h3>
        <p>
            Whence is not directed at children and does not knowingly collect data from them.
        </p>

        <h3>Changes to this policy</h3>
        <p>
            If this policy changes, the &quot;last updated&quot; date below will change and the new policy will be
            available at this URL.
        </p>

        <h3>Contact</h3>
        <p>
            Questions? <Link href='/contact?referrer=whence'>Get in touch</Link>.
        </p>

        <p className='text-sm'><em>Last updated: {LAST_UPDATED}</em></p>

    </Page>;
}
