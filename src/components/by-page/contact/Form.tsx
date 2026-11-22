import { useState, useRef } from 'react';
import { usePlausible } from "next-plausible";
import Loader from '@/components/global/Loader';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export default function Form() {
    const [state, setState]=useState<'not_submitted' | 'loading' | 'submitted'>('not_submitted');
    const plausible=usePlausible();
    const previousPage=useSearchParams()?.get('referrer');
    const startedAt=useRef(Date.now());
    
    return <>
        <style jsx>{`
            input, textarea {
                border: 1px solid black;
                background-color: #dde5ff;
                border-radius: 0.4rem;
                padding: 0.2rem 0.8rem;
            }
            
            input:invalid, textarea:invalid {
                background-color: #fde2f0;
            }
              
            input:hover, textarea:hover {
                background-color: #c4c9f2;
            }
              
            input:focus, textarea:focus {
                background-color: #d4e0fd;
            }

            /* #name, #email {
                width: 214px;
            } */
            
            /* #message {
                max-width: 440px;
            } */
        `}</style>

        {/* justify-around */}

        <div className={`border-black border-solid border-2 mx-auto rounded-3xl d:my-[100px] m:my-[50px]
            flex flex-col items-center
            max-w-[540px] min-h-[500px]
            leading-loose bg-[#fff0d4] dark:bg-[#222] d:px-8`}> {/* Box */}
            <h2 className='pt-6'>I&apos;d Love to Talk with You</h2>
            <p className='text-center mb-3'>Fill out the form below or email <Link href='mailto:joel@joelgrayson.com'>joel@joelgrayson.com</Link></p>
            {
                state==='not_submitted'
                ? <form id='contactForm' method='POST' className='flex flex-col items-center w-full px-5' action='#' onSubmit={handleSubmit}>
                    <div className='w-full flex m:flex-col items-center justify-center gap-[12px] pb-3'>
                        <input type='text' name='name' id='name' placeholder='Name' className='w-full' />
                        <input type='email' name='email' id='email' placeholder='Email' className='w-full' />
                    </div>
                    <textarea name='message' id='message' placeholder='Type your message here' form='contactForm'
                        // cols={50}
                        rows={8}
                        className='mx-8 resize-none mb-[-5px] w-full'
                    />
                    <br />
                    {/* Honeypot: hidden from humans, bots fill it in */}
                    <input type='text' name='website' tabIndex={-1} autoComplete='off' aria-hidden='true'
                        style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, opacity: 0 }} />
                    <input className='w-fit mb-6 button dark:text-black' type='submit' value='Send' />
                </form>
                : state==='loading'
                ? <Loader />
                : state==='submitted'
                && <div className='text-green-500 font-bold'>Message received. Thanks for getting in touch!</div>
            }
        </div>
    </>;

    function handleSubmit(e: any) {
        e.preventDefault();
        
        plausible('contactFormSubmitted');
        
        const values={
            name: e.target[0].value,
            email: e.target[1].value,
            message: e.target[2].value,
            website: e.target.website.value,
            startedAt: startedAt.current,
            previousPage
        };

        setState('loading');
        
        fetch('/api/contact/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(values)
        })
            .then(res=>res.json())
            .then(res=>{
                console.log('form submitted:', res);
                setState('submitted');
            });
    }
}
