// Sends contact form messages through your own Gmail account. Runs on Vercel.
// Needs two environment variables in the Vercel project settings:
//   GMAIL_USER          the Gmail address that sends and receives the messages
//   GMAIL_APP_PASSWORD  a Google app password (not the normal account password)
// Never write the password in this file: the repository is public.
const nodemailer = require('nodemailer');
const emailHtml = require('./_email.js');

const LIMITS = { name: 100, email: 200, message: 5000 };

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ ok: false, error: 'Use POST' });
    }

    let body;
    try {
        body = req.body ?? {}; // Vercel parses the JSON, and throws here if it is malformed
    } catch {
        return res.status(400).json({ ok: false, error: 'Invalid request' });
    }

    // A field people can't see. Only bots fill it in, so pretend it worked.
    if (body.website) return res.status(200).json({ ok: true });

    const fields = {};
    for (const [key, max] of Object.entries(LIMITS)) {
        const value = typeof body[key] === 'string' ? body[key].trim() : '';
        if (!value || value.length > max) return res.status(400).json({ ok: false, error: `Check the ${key} field` });
        fields[key] = value;
    }
    const name = fields.name.replace(/\s+/g, ' ');
    const { email, message } = fields;
    if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) {
        return res.status(400).json({ ok: false, error: 'Check the email field' });
    }

    const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;
    if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
        console.error('Contact form: GMAIL_USER or GMAIL_APP_PASSWORD is not set');
        return res.status(500).json({ ok: false, error: 'Email is not set up' });
    }

    try {
        const transport = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD.replace(/\s/g, '') }
        });
        await transport.sendMail({
            from: { name: 'Portfolio contact form', address: GMAIL_USER },
            to: GMAIL_USER,
            replyTo: { name, address: email },
            subject: `Portfolio message from ${name}`,
            text: `${message}\n\n${name}\n${email}`, // for email apps that don't show HTML
            html: emailHtml({ name, email, message })
        });
        return res.status(200).json({ ok: true });
    } catch (error) {
        console.error('Contact form: sending failed:', error.code, error.message);
        return res.status(502).json({ ok: false, error: 'Sending failed' });
    }
};
