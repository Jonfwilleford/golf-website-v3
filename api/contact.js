import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

const CLUB_EMAIL   = process.env.CLUB_EMAIL   || 'info@hendersoncountryclub.com';
const FROM_ADDRESS = process.env.FROM_ADDRESS || 'Henderson CC <noreply@hendersoncountryclub.com>';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, phone, subject, message } = req.body ?? {};

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }

  try {
    // Notification to club
    await resend.emails.send({
      from:    FROM_ADDRESS,
      to:      CLUB_EMAIL,
      replyTo: email,
      subject: `[Contact Form] ${subject || 'New message from website'} — ${name}`,
      html: `
        <h2>New contact form submission</h2>
        <p><strong>Name:</strong> ${esc(name)}</p>
        <p><strong>Email:</strong> ${esc(email)}</p>
        ${phone ? `<p><strong>Phone:</strong> ${esc(phone)}</p>` : ''}
        ${subject ? `<p><strong>Subject:</strong> ${esc(subject)}</p>` : ''}
        <p><strong>Message:</strong></p>
        <p style="white-space:pre-line">${esc(message)}</p>
      `,
    });

    // Auto-confirmation to submitter
    await resend.emails.send({
      from:    FROM_ADDRESS,
      to:      email,
      subject: 'We received your message — Henderson Country Club',
      html: `
        <p>Hi ${esc(name)},</p>
        <p>Thank you for reaching out to Henderson Country Club. We'll be in touch within one business day.</p>
        <p>In the meantime, you can reach us directly at <a href="tel:+19031234567">(903) 123-4567</a>.</p>
        <p>— Henderson Country Club</p>
      `,
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Resend error:', err);
    return res.status(500).json({ error: 'Failed to send email.' });
  }
}

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
