import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

// Global in-memory OTP store
if (!global.bltechOtpStore) {
  global.bltechOtpStore = new Map();
}

// Universal SMTP Transporter helper
function getTransporter() {
  const user =
    process.env.SMTP_USER ||
    process.env.EMAIL_USER ||
    process.env.GMAIL_USER ||
    process.env.MAIL_USER;

  const pass =
    process.env.SMTP_PASS ||
    process.env.EMAIL_PASS ||
    process.env.GMAIL_PASS ||
    process.env.MAIL_PASS ||
    process.env.GMAIL_APP_PASSWORD;

  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 465;
  const secure = process.env.SMTP_SECURE !== 'false';

  if (!user || !pass) {
    return null;
  }

  // Remove any spaces from app password if present
  const cleanPass = pass.replace(/\s+/g, '');

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: user.trim(),
      pass: cleanPass,
    },
  });
}

// HTML Template for OTP Email
function buildEmailTemplate(otp, purpose) {
  const title =
    purpose?.includes('register')
      ? 'Email Verification Code'
      : 'Account Sign-In Verification';

  return `
    <div style="font-family: Arial, sans-serif; max-width: 580px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #0d5c3b, #063120); padding: 30px 20px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 24px; font-weight: bold; letter-spacing: 1px;">BL TECHNOLOGIES</h1>
        <p style="margin: 5px 0 0 0; font-size: 13px; color: #86efac; text-transform: uppercase;">Security & Verification Portal</p>
      </div>

      <div style="padding: 30px 25px; color: #1e293b;">
        <h2 style="font-size: 18px; margin-top: 0; color: #0f172a;">${title}</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #475569;">
          Your 6-digit verification code is below. This code will expire in <strong>5 minutes</strong>.
        </p>

        <div style="background-color: #f0fdf4; border: 2px dashed #0d5c3b; border-radius: 8px; padding: 18px; text-align: center; margin: 25px 0;">
          <span style="font-size: 34px; font-weight: bold; letter-spacing: 8px; color: #0d5c3b; font-family: monospace;">${otp}</span>
        </div>

        <p style="font-size: 12px; line-height: 1.5; color: #64748b; margin-top: 20px;">
          If you did not request this code, please ignore this email.
        </p>
      </div>

      <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 15px; text-align: center; font-size: 11px; color: #94a3b8;">
        &copy; ${new Date().getFullYear()} BL Technologies &middot; All Rights Reserved
      </div>
    </div>
  `;
}

export async function POST(request) {
  try {
    const { action, email, otp, purpose } = await request.json();

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // 1. ACTION: SEND OTP
    if (action === 'send') {
      if (purpose === 'employee_login') {
        const applications = global.employeeApplicationsStore || [];
        const employee = applications.find(
          (app) =>
            app.email.toLowerCase() === normalizedEmail ||
            app.id.toLowerCase() === normalizedEmail
        );

        if (!employee) {
          return NextResponse.json(
            { success: false, message: 'No registered staff account found with this email or ID.' },
            { status: 404 }
          );
        }

        if (employee.status !== 'Approved & Onboarded') {
          return NextResponse.json(
            {
              success: false,
              statusRestricted: true,
              currentStatus: employee.status,
              message: `Your application is "${employee.status}". Access is granted after HR approval.`,
            },
            { status: 403 }
          );
        }
      }

      // Generate 6-digit code
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = Date.now() + 5 * 60 * 1000;

      global.bltechOtpStore.set(normalizedEmail, {
        otp: generatedOtp,
        expiresAt,
        purpose,
        verified: false,
      });

      // Dispatch real email via Nodemailer
      const transporter = getTransporter();
      let emailSent = false;
      let emailError = null;

      if (transporter) {
        try {
          const senderEmail =
            process.env.SMTP_USER ||
            process.env.EMAIL_USER ||
            process.env.GMAIL_USER;

          await transporter.sendMail({
            from: `"BL Technologies" <${senderEmail}>`,
            to: normalizedEmail,
            subject: `Your BL Technologies Verification Code: ${generatedOtp}`,
            text: `Your BL Technologies verification code is: ${generatedOtp}`,
            html: buildEmailTemplate(generatedOtp, purpose),
          });

          emailSent = true;
          console.log(`[SUCCESS] Email OTP dispatched to ${normalizedEmail}`);
        } catch (err) {
          emailError = err.message;
          console.error(`[SMTP ERROR] Could not send email:`, err);
        }
      } else {
        console.warn(`[SMTP WARN] No SMTP credentials found in .env.local`);
      }

      return NextResponse.json({
        success: true,
        message: emailSent
          ? `Verification code sent to ${normalizedEmail}. Please check your inbox and spam folder.`
          : emailError
          ? `SMTP error: ${emailError}`
          : `Verification code generated. (Check .env.local for SMTP credentials)`,
        emailSent,
        // Only return dev code if real email wasn't sent
        devOtp: !emailSent ? generatedOtp : undefined,
      });
    }

    // 2. ACTION: VERIFY OTP
    if (action === 'verify') {
      if (!otp) {
        return NextResponse.json(
          { success: false, message: 'Please enter the 6-digit verification code.' },
          { status: 400 }
        );
      }

      const record = global.bltechOtpStore.get(normalizedEmail);

      if (!record) {
        return NextResponse.json(
          { success: false, message: 'No OTP request found. Please request a new code.' },
          { status: 400 }
        );
      }

      if (Date.now() > record.expiresAt) {
        global.bltechOtpStore.delete(normalizedEmail);
        return NextResponse.json(
          { success: false, message: 'Verification code has expired. Please request a new one.' },
          { status: 400 }
        );
      }

      if (record.otp !== otp.toString().trim()) {
        return NextResponse.json(
          { success: false, message: 'Invalid verification code. Please check and try again.' },
          { status: 400 }
        );
      }

      record.verified = true;
      global.bltechOtpStore.set(normalizedEmail, record);

      return NextResponse.json({
        success: true,
        message: 'Email verified successfully!',
      });
    }

    return NextResponse.json({ success: false, message: 'Invalid action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: 'OTP Service Error: ' + err.message },
      { status: 500 }
    );
  }
}
