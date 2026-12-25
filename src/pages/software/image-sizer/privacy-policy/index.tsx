import Page from '@/components/page/DefaultPage';
import Link from 'next/link';

export default function ImageSizerPrivacyPolicy() {
    return <Page bottomPadding>
        <h1 className='text-4xl'>Image Sizer Privacy Policy</h1>

        <p><i>Last updated December 24, 2026</i></p>

        <p><Link href='/software/image-sizer'>Image Sizer</Link> is a Google Docs add-on that sets images in a document to an exact size. This policy explains what Google user data the add-on accesses, how that data is used, and how it is protected. In short: Image Sizer only works inside the document you open it in, it never stores the content of your documents, and it does not sell or share your data.</p>

        <h3>Google user data the add-on accesses</h3>
        <p>Image Sizer requests two Google permissions (OAuth scopes):</p>
        <ul className='list-disc ml-8'>
            <li>
                <b>View and manage documents that this application has been installed in</b> (<code>https://www.googleapis.com/auth/documents.currentonly</code>). With this permission the add-on accesses the following data, only in the Google Doc where you open it:
                <ul className='list-disc ml-8'>
                    <li>your current selection in the document, to find which images are selected;</li>
                    <li>the width and height of the selected images;</li>
                    <li>the image file data of a selected image, only when you click &quot;Original size&quot;, to read its original pixel dimensions;</li>
                    <li>the page width and margins of the document, only when you click &quot;Page width&quot;.</li>
                </ul>
                The only change the add-on makes is to set the width and height of the images you selected.
            </li>
            <li>
                <b>Display and run third-party web content in prompts and sidebars inside Google applications</b> (<code>https://www.googleapis.com/auth/script.container.ui</code>). This permission lets the add-on show its sidebar and a size prompt inside Google Docs. It does not give access to any of your data.
            </li>
        </ul>
        <p>Image Sizer does not access your other documents, your Google Drive files, your Gmail, your contacts, your calendar, or your name and email address.</p>

        <h3>How the data is used</h3>
        <ul className='list-disc ml-8'>
            <li>The data above is used for one purpose: to show you the size of the selected images and to resize them when you ask.</li>
            <li>It is processed only at the moment you use the add-on and is not kept afterward.</li>
            <li>Your data is not used for advertising, analytics, or profiling.</li>
            <li>Your data is not used to develop, train, or improve any artificial intelligence or machine learning models.</li>
            <li>No person, including the developer, reads the content of your documents.</li>
        </ul>

        <h3>Data storage</h3>
        <ul className='list-disc ml-8'>
            <li><b>Document content is never stored.</b> The text and images of your documents are not copied, saved, or logged anywhere by the add-on.</li>
            <li><b>Your preferences are stored by Google.</b> The unit you last used (pixels, inches, or centimeters) and your list of quick sizes are saved in Google Apps Script&apos;s per-user storage (User Properties), tied to your Google account, so that they are there the next time you open the sidebar. These settings contain no document content and are not readable by other users or by the developer.</li>
            <li><b>Error reports.</b> If the add-on crashes, Google Cloud Logging records the technical error message so that the bug can be fixed. These reports do not contain the content of your documents.</li>
        </ul>

        <h3>Data sharing</h3>
        <p>Image Sizer does not sell, rent, transfer, or share Google user data with anyone. The add-on has no server of its own: nothing is sent to joelgrayson.com or to any third party.</p>

        <h3>How your data is protected</h3>
        <ul className='list-disc ml-8'>
            <li><b>Your data stays inside Google.</b> The add-on runs entirely on Google&apos;s servers through Google Apps Script. Your document data is never transmitted to any system outside Google, so there is no external database or server holding it that could be breached.</li>
            <li><b>Encryption.</b> All communication between your browser, Google Docs, and the add-on takes place over encrypted HTTPS connections. Your saved preferences are stored on Google&apos;s infrastructure, which encrypts data at rest.</li>
            <li><b>Least access.</b> The add-on requests the narrowest document permission available: it can only work with the document you open it in, never your other files.</li>
            <li><b>Restricted access.</b> Error reports are visible only to the developer&apos;s Google Cloud account, which is protected by two-step verification, and they do not contain document content.</li>
            <li><b>No third-party code.</b> The sidebar loads no outside scripts, trackers, or advertising.</li>
        </ul>

        <h3>Retention and deletion</h3>
        <ul className='list-disc ml-8'>
            <li>Document data is not retained: it is used only while a resize is being performed.</li>
            <li>Your saved preferences are kept until you change them or uninstall the add-on.</li>
            <li>Error reports are deleted automatically after Google Cloud Logging&apos;s standard retention period (30 days).</li>
            <li>You can remove the add-on&apos;s access at any time by uninstalling Image Sizer from the Google Workspace Marketplace or from your Google Account&apos;s third-party connections page. To ask for your saved preferences to be deleted, use the contact details below.</li>
        </ul>

        <h3>Limited Use</h3>
        <p>Image Sizer&apos;s use and transfer to any other app of information received from Google APIs will adhere to the <Link href='https://developers.google.com/terms/api-services-user-data-policy' target='_blank'>Google API Services User Data Policy</Link>, including the Limited Use requirements.</p>

        <h3>Changes to this policy</h3>
        <p>If this policy changes, the updated version will be posted on this page with a new date at the top.</p>

        <h3>Contact</h3>
        <p>For any questions, please contact Joel Grayson through <Link href='/contact?referrer=image_sizer_privacy_policy'>this form</Link> or by emailing joel@joelgrayson.com.</p>
    </Page>;
}
