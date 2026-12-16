import nodemailer from 'nodemailer';

const resend = () => !!(process.env.RESEND_API_KEY && process.env.MAIL_FROM);
const gmail = () => !!(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
export const mailReady = () => resend() || gmail();

export async function sendMail(to, subject, text) {
  if (!resend()) {
    const user = process.env.GMAIL_USER.trim();
    const pass = process.env.GMAIL_APP_PASSWORD.replace(/\s/g, ''); // Google shows it in groups of four
    const smtp = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user, pass }, connectionTimeout: 10000, socketTimeout: 10000 });
    await smtp.sendMail({ from: { name: 'WELLS', address: user }, to: { name: '', address: to }, subject, text });
    return;
  }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ from: process.env.MAIL_FROM, to: [to], subject, text }),
    signal: AbortSignal.timeout(10000)
  });
  if (!r.ok) throw new Error('mail failed: ' + r.status + ' ' + (await r.text()).slice(0, 300));
}
