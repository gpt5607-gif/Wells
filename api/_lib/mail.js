import nodemailer from 'nodemailer';

const resend = () => !!(process.env.RESEND_API_KEY && process.env.MAIL_FROM);
// Gmail or Naver mailbox. GMAIL_* are the older names of the same two settings.
const mailbox = () => ({ user: (process.env.MAIL_USER || process.env.GMAIL_USER || '').trim(), pass: (process.env.MAIL_APP_PASSWORD || process.env.GMAIL_APP_PASSWORD || '').replace(/\s/g, '') });
export const mailReady = () => resend() || !!(mailbox().user && mailbox().pass);

export async function sendMail(to, subject, text) {
  if (!resend()) {
    const { user, pass } = mailbox();
    const host = /@naver\.com$/i.test(user) ? 'smtp.naver.com' : 'smtp.gmail.com';
    const smtp = nodemailer.createTransport({ host, port: 465, secure: true, auth: { user, pass }, connectionTimeout: 10000, socketTimeout: 10000 });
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
