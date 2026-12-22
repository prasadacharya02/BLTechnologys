import { NextResponse } from 'next/server';

if (!global.employeeApplicationsStore) {
  global.employeeApplicationsStore = [
    {
      applicationId: 'BLT-EMP-2025-1024',
      fullName: 'ROHITH',
      email: 'rohith@example.com',
      phone: '9876543210',
      roleApplied: 'Security & CCTV Field Technician',
      appliedRole: 'Security & CCTV Field Technician',
      panNumber: 'ABCDE1234F',
      aadhaarNumber: '1234 5678 9012',
      city: 'Bangalore',
      experience: '3-5 Years',
      experienceYears: '3-5',
      status: 'Under Review',
      interviewNotes: 'Your application has been received and is currently under screening review.',
      adminRemarks: 'Your application has been received and is currently under screening review.',
      appliedAt: new Date().toISOString()
    }
  ];
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query');

    const applications = (global.employeeApplicationsStore || []).map((app) => ({
      ...app,
      appliedRole: app.appliedRole || app.roleApplied,
      experienceYears: app.experienceYears || app.experience,
      adminRemarks: app.adminRemarks || app.interviewNotes
    }));

    if (query) {
      const cleanQuery = query.trim().toLowerCase();
      const found = applications.find(
        (app) =>
          (app.applicationId && app.applicationId.toLowerCase().includes(cleanQuery)) ||
          (app.email && app.email.toLowerCase().includes(cleanQuery)) ||
          (app.phone && app.phone.includes(cleanQuery))
      );

      if (found) {
        return NextResponse.json({ success: true, application: found, data: found });
      } else {
        return NextResponse.json(
          { message: `No application found matching "${query}".` },
          { status: 404 }
        );
      }
    }

    // Returns both .data and .applications so all components receive the array
    return NextResponse.json({
      success: true,
      data: applications,
      applications: applications
    });
  } catch (error) {
    console.error('Error fetching applications:', error);
    return NextResponse.json(
      { message: 'Internal server error while fetching application.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { applicationId, status, adminRemarks, interviewNotes } = body;

    if (!applicationId || !status) {
      return NextResponse.json(
        { message: 'applicationId and status are required for status update.' },
        { status: 400 }
      );
    }

    const applications = global.employeeApplicationsStore || [];
    const appIndex = applications.findIndex((a) => a.applicationId === applicationId);

    if (appIndex !== -1) {
      const remarks = adminRemarks || interviewNotes || applications[appIndex].interviewNotes;
      applications[appIndex].status = status;
      applications[appIndex].interviewNotes = remarks;
      applications[appIndex].adminRemarks = remarks;
      applications[appIndex].updatedAt = new Date().toISOString();
    }

    return NextResponse.json({
      success: true,
      message: `Application ${applicationId} status updated to ${status}.`
    });
  } catch (error) {
    console.error('Error updating application status:', error);
    return NextResponse.json(
      { message: 'Failed to update application status.' },
      { status: 500 }
    );
  }
}
