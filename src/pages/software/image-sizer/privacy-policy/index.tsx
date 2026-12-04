import Page from '@/components/page/DefaultPage';
import Link from 'next/link';

export default function ImageSizerPrivacyPolicy() {
    return <Page bottomPadding>
        <h1 className='text-4xl'>Image Sizer Privacy Policy</h1>

        <p><i>Last updated December 3, 2026</i></p>

        <p><Link href='/software/image-sizer'>Image Sizer</Link> is a Google Docs add-on that resizes images in the document you have open. It does not collect, sell, or share your data.</p>

        <h3>What the add-on accesses</h3>
        <ul className='list-disc ml-8'>
            <li><b>The document you run it in.</b> When you use the add-on, it reads the size of the images you have selected and changes their width and height. It only has access to the document it is opened in, not your other files.</li>
            <li><b>Your preferences.</b> The unit you last used (pixels, inches, or centimeters) and your quick sizes are saved in Google&apos;s per-user storage for add-ons, tied to your Google account, so they are there the next time you open the sidebar.</li>
        </ul>

        <h3>What happens to your data</h3>
        <ul className='list-disc ml-8'>
            <li>The add-on runs entirely on Google&apos;s servers through Google Apps Script. Nothing is sent to joelgrayson.com or to any third party.</li>
            <li>Your document&apos;s text and images are never stored, copied, or read by the developer.</li>
            <li>There is no advertising, analytics, or tracking.</li>
            <li>If the add-on crashes, Google records the error message for the developer so the bug can be fixed. These error reports do not contain your document&apos;s content.</li>
        </ul>

        <h3>Removing your data</h3>
        <p>Uninstalling Image Sizer from the Google Workspace Marketplace removes its access to your documents. Your saved preferences are the only data kept, and they are held by Google on your account.</p>

        <h3>Contact</h3>
        <p>For any questions, please contact Joel Grayson through <Link href='/contact?referrer=image_sizer_privacy_policy'>this form</Link> or by emailing joel@joelgrayson.com.</p>
    </Page>;
}
