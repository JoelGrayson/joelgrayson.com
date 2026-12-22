import Page from '@/components/page/DefaultPage';
import Link from 'next/link';

export default function ImageSizer() {
    return <Page bottomPadding>
        <h1 className='text-center'>Image Sizer</h1>

        <p>Image Sizer is a Google Docs add-on for setting images to an exact size. Select one or more images, then type a width or height in pixels, inches, or centimeters, pick a quick size, fit the image to the page width, or restore its original size. Proportions are kept unless you unlock them.</p>

        <div className='my-6 mx-auto w-full max-w-[720px] aspect-video'>
            <iframe
                className='w-full h-full rounded-lg'
                src='https://www.youtube.com/embed/VXW8K-l6IOY'
                title='Image Sizer demo video'
                allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
                allowFullScreen
            />
        </div>

        <h3>How to use</h3>
        <ol className='list-decimal ml-8'>
            <li>In a Google Doc, open <b>Extensions &gt; Image Sizer &gt; Show sidebar</b>.</li>
            <li>Click an image (or select a portion of the document to change multiple images).</li>
            <li>Enter a size and press <b>Apply</b>, or click one of the quick sizes.</li>
        </ol>

        <br />

        <h3>Support</h3>
        <p>For any questions or bug reports, please contact Joel Grayson through <Link href='/contact?referrer=image_sizer'>this form</Link> or by emailing joel@joelgrayson.com.</p>

        <h3>Terms of Service</h3>
        <p>Do not use this add-on for illegal purposes. It is provided as is, without warranty, and I am not responsible for any damages caused by it. You are allowed to modify the code and use it in your own projects, but do not simply republish this add-on as your own.</p>

        <h3>Privacy Policy</h3>
        <p>Image Sizer does not collect, sell, or share your data. See the full <Link href='/software/image-sizer/privacy-policy'>privacy policy</Link>.</p>
    </Page>;
}
