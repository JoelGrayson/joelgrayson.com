import type { NextApiRequest, NextApiResponse } from 'next';
import notifyJoel from '../../../helpers/notifyJoel';
import prisma from '@/data/prisma/client';

const MIN_FILL_MS=3000; // humans take longer than 3s to fill out the form

// Bots fill fields with random mixed-case strings like "yMOsXFEbpTKNaRtJcntz"
function looksLikeGibberish(s: string) {
    const t=s.trim();
    if (!/^[A-Za-z]{10,}$/.test(t)) return false; // single long word of letters only
    const caseSwitches=(t.match(/[a-z][A-Z]|[A-Z][a-z]/g) || []).length;
    return caseSwitches>=4;
}

function isSpam(body: any): string | null {
    const { name, email, message, website, startedAt }=body || {};
    if (website) return 'honeypot';
    if (typeof startedAt!=='number' || Date.now()-startedAt<MIN_FILL_MS) return 'timing';
    if (typeof name!=='string' || typeof email!=='string' || typeof message!=='string') return 'types';
    if (!message.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'invalid';
    if (looksLikeGibberish(name) || looksLikeGibberish(message)) return 'gibberish';
    if ((email.split('@')[0].match(/\./g) || []).length>=3) return 'dotted-email'; // e.g. oj.o.sa.hay.i.22@gmail.com
    return null;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse<{message: string, queryRes?: any; origin?: string}>) {
    if (req.method!=='POST') return res.status(405).json({ message: 'Method not allowed' });

    const { name, email, message, previousPage }=req.body || {};
    const origin=req.headers.origin || 'joelgrayson.com';

    const spamReason=isSpam(req.body);
    if (spamReason) {
        console.log(`Contact form spam blocked (${spamReason}):`, { name, email });
        // Pretend it worked so bots don't adapt
        return res.status(200).json({ message: `Thanks, ${name}! We will reach out to you soon.`, origin });
    }

    const notifyJoelMsg=`${name} <${email}> wrote:\n${message}`;
    await notifyJoel({ //notify Joel of contact form submission
        email: {
            subject: `${name} <${email}> contacted you through ${origin}`,
            replyTo: email,
            body: notifyJoelMsg
        },
        text: `New Contact Form Submission: ${notifyJoelMsg}`
    });

    await prisma.contact.create({
        data: {
            date: new Date(),
            name,
            email,
            message,
            origin,
            previousPage
        }
    });

    res.status(200).json({
        message: `Thanks, ${name}! We will reach out to you soon.`,
        origin
    });
}
