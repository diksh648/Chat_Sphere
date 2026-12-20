const nodemailer = require('nodemailer');

// Render free web services block the SMTP ports 25, 465 and 587.
// So we send with an email API over HTTPS when a key is set.
//   BREVO_API_KEY  free plan: 300 mails a day, sends to any address
//   RESEND_API_KEY free plan: 100 mails a day, but without a domain it
//                  only sends to the Resend account address
// With no key we fall back to Gmail SMTP, which works on a local machine.

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
});

// "ChatSphere <me@gmail.com>" -> { name: 'ChatSphere', email: 'me@gmail.com' }
function readFrom() {
    const from = process.env.EMAIL_FROM || process.env.EMAIL_USER || '';
    const match = from.match(/^\s*(.*?)\s*<(.+)>\s*$/);

    if (match) {
        return { name: match[1] || 'ChatSphere', email: match[2].trim() };
    }

    return { name: 'ChatSphere', email: from.trim() };
}

async function sendWithBrevo({ to, subject, text }) {
    const from = readFrom();

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'api-key': process.env.BREVO_API_KEY
        },
        body: JSON.stringify({
            sender: { name: from.name, email: from.email },
            to: [{ email: to }],
            subject: subject,
            textContent: text
        })
    });

    if (!response.ok) {
        const body = await response.text();
        throw new Error(`Brevo error ${response.status}: ${body}`);
    }

    const data = await response.json().catch(() => ({}));
    console.log('Brevo message id:', data.messageId || 'unknown');
}

async function sendWithResend({ to, subject, text }) {
    const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`
        },
        body: JSON.stringify({
            from: process.env.EMAIL_FROM || 'ChatSphere <onboarding@resend.dev>',
            to: [to],
            subject: subject,
            text: text
        })
    });

    if (!response.ok) {
        const body = await response.text();
        throw new Error(`Resend error ${response.status}: ${body}`);
    }
}

async function sendMail(message) {
    if (process.env.BREVO_API_KEY) {
        return sendWithBrevo(message);
    }

    if (process.env.RESEND_API_KEY) {
        return sendWithResend(message);
    }

    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: message.to,
        subject: message.subject,
        text: message.text
    });
}

module.exports = { sendMail };
