import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { identifier, password, isOtpLogin, otp } = body;

    if (!identifier) {
      return NextResponse.json(
        { success: false, message: 'Please provide your Application ID or Email.' },
        { status: 400 }
      );
    }

    const cleanId = identifier.trim().toLowerCase();
    const applications = global.employeeApplicationsStore || [];

    // Find applicant/employee by ID, email, or phone
    const employee = applications.find(
      (app) =>
        app.id.toLowerCase() === cleanId ||
        app.email.toLowerCase() === cleanId ||
        app.phone.trim() === cleanId
    );

    if (!employee) {
      return NextResponse.json(
        {
          success: false,
          message: 'No employee or applicant record found matching these details.',
        },
        { status: 404 }
      );
    }

    // 1. Enforce Onboarding Approval Guard
    if (employee.status !== 'Approved & Onboarded') {
      return NextResponse.json(
        {
          success: false,
          statusRestricted: true,
          currentStatus: employee.status,
          message: `Access denied. Your application is currently "${employee.status}". Access to the work dashboard is granted only after HR approval and onboarding.`,
        },
        { status: 403 }
      );
    }

    // 2. Verification via OTP
    if (isOtpLogin) {
      const emailKey = employee.email.toLowerCase();
      const otpRecord = global.bltechOtpStore?.get(emailKey);

      if (!otpRecord) {
        return NextResponse.json(
          { success: false, message: 'Please request a login code first.' },
          { status: 400 }
        );
      }

      if (Date.now() > otpRecord.expiresAt) {
        return NextResponse.json(
          { success: false, message: 'OTP has expired. Please request a new code.' },
          { status: 400 }
        );
      }

      if (otpRecord.otp !== otp?.trim()) {
        return NextResponse.json(
          { success: false, message: 'Invalid OTP code. Please try again.' },
          { status: 400 }
        );
      }

      // Clear OTP after successful use
      global.bltechOtpStore.delete(emailKey);
    } else {
      // 3. Verification via Password
      const validPassword = employee.password || 'password123';
      if (password !== validPassword) {
        return NextResponse.json(
          { success: false, message: 'Invalid password. Please verify and try again.' },
          { status: 401 }
        );
      }
    }

    // Return sanitized session data
    const sessionData = {
      id: employee.id,
      fullName: employee.fullName,
      email: employee.email,
      phone: employee.phone,
      roleApplied: employee.roleApplied,
      city: employee.city,
      status: employee.status,
      assignedArea: employee.city || 'Bangalore',
      loginTimestamp: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      message: 'Login successful. Welcome back, ' + employee.fullName,
      employee: sessionData,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: 'Internal Server Error: ' + err.message },
      { status: 500 }
    );
  }
}
