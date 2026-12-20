const nodemailer = require('nodemailer');

// Render free web services block the SMTP ports 25, 465 and 587.
// If RESEND_API_KEY is set we send over HTTPS, which always works.
// Otherwise we send with Gmail SMTP, which works on a local machine.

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

async function sendMail({ to, subject, text }) {
    if (process.env.RESEND_API_KEY) {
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

        return;
    }

    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: to,
        subject: subject,
        text: text
    });
}

module.exports = { sendMail };
