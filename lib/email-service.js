
import 'server-only';

import nodemailer from 'nodemailer';

function getTransporter() {
  const email = process.env.SMTP_EMAIL?.trim();
  const appPassword = process.env.SMTP_APP_PASSWORD?.replace(/\s/g, '');

  if (!email || !appPassword) {
    throw new Error('Email service credentials are not configured.');
  }

  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: email,
      pass: appPassword,
    },
  });
}

export async function sendVerificationOtp(email, otp) {
  if (!/^\d{6}$/.test(String(otp))) {
    throw new Error('Invalid verification code.');
  }

  const transporter = getTransporter();

  await transporter.sendMail({
    from: `"BL Technologys" <${process.env.SMTP_EMAIL.trim()}>`,
    to: email,
    subject: 'Verify your BL Technologys account',
    text: `Your BL Technologys verification code is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:24px;color:#222">
        <h2 style="color:#15803D">BL Technologys</h2>
        <p>Your email verification code is:</p>
        <div style="font-size:30px;font-weight:bold;letter-spacing:8px;padding:16px;background:#f0fdf4;text-align:center">
          ${otp}
        </div>
        <p>This code expires in 5 minutes.</p>
        <p>If you did not request this code, you can ignore this email.</p>
      </div>
    `,
  });
}
