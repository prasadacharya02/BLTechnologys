import { NextResponse } from 'next/server';

// Global shared store for tasks assigned to field employees
if (!global.employeeTasksStore) {
  global.employeeTasksStore = [
    {
      taskId: 'TSK-9901',
      ticketId: 'SRV-2025-0812',
      assignedToEmployeeId: 'BLT-EMP-2025-1001',
      assignedToName: 'Prashanth Rao',
      customerName: 'Aarav Residency Society',
      customerPhone: '+91 94401 22334',
      serviceType: 'CCTV 8CH NVR Offline & Camera Re-alignment',
      category: 'Service with Warranty',
      priority: 'HIGH',
      address: 'Plot 42, Road No 12, Banjara Hills, Hyderabad',
      coordinates: '17.4156, 78.4350',
      issuePhotoUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80',
      status: 'In-Progress',
      assignedDate: 'Today, 09:30 AM',
      deadline: 'Today, 05:00 PM',
      workNotes: 'Client reported channel 3 and 7 camera feeds are blacked out after heavy rainfall.'
    },
    {
      taskId: 'TSK-9902',
      ticketId: 'SRV-2025-0815',
      assignedToEmployeeId: 'BLT-EMP-2025-1001',
      assignedToName: 'Prashanth Rao',
      customerName: 'Cyber Towers Tech Park (Block B)',
      customerPhone: '+91 98850 11223',
      serviceType: 'Biometric Access Control & Boom Barrier Sensor Replacement',
      category: 'Service without Warranty',
      priority: 'MEDIUM',
      address: 'Hitech City Main Rd, Phase 2, Madhapur, Hyderabad',
      coordinates: '17.4504, 78.3808',
      issuePhotoUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80',
      status: 'Assigned',
      assignedDate: 'Today, 11:15 AM',
      deadline: 'Tomorrow, 01:00 PM',
      workNotes: 'Boom barrier RFID reader not triggering opening signal on smartcards.'
    },
    {
      taskId: 'TSK-9903',
      ticketId: 'SRV-2025-0798',
      assignedToEmployeeId: 'BLT-EMP-2025-1001',
      assignedToName: 'Prashanth Rao',
      customerName: 'Dr. V. K. Reddy Clinic',
      customerPhone: '+91 99663 88771',
      serviceType: 'Fire Alarm Smoke Detector Calibration',
      category: 'New Enquiry',
      priority: 'LOW',
      address: 'Near Apollo Pharmacy, Jubilee Hills Rd No 36, Hyderabad',
      coordinates: '17.4319, 78.4073',
      issuePhotoUrl: '',
      status: 'Completed',
      assignedDate: 'Yesterday, 02:00 PM',
      deadline: 'Yesterday, 06:00 PM',
      workNotes: 'Resolved false alarm sensor trigger. Replaced faulty optical chamber.'
    }
  ];
}

// GET tasks for the employee
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const employeeId = searchParams.get('employeeId');

    let tasks = global.employeeTasksStore;
    if (employeeId) {
      tasks = tasks.filter(
        (t) => !t.assignedToEmployeeId || t.assignedToEmployeeId === employeeId
      );
    }

    return NextResponse.json({ success: true, tasks }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to retrieve assigned tasks.' },
      { status: 500 }
    );
  }
}

// PATCH task status & work execution notes
export async function PATCH(request) {
  try {
    const body = await request.json();
    const { taskId, status, closureNotes } = body;

    const taskIndex = global.employeeTasksStore.findIndex((t) => t.taskId === taskId);
    if (taskIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'Task ID not found.' },
        { status: 404 }
      );
    }

    if (status) {
      global.employeeTasksStore[taskIndex].status = status;
    }
    if (closureNotes) {
      global.employeeTasksStore[taskIndex].workNotes = closureNotes;
    }
    global.employeeTasksStore[taskIndex].updatedAt = new Date().toISOString();

    return NextResponse.json(
      {
        success: true,
        message: `Task ${taskId} marked as "${status}".`,
        task: global.employeeTasksStore[taskIndex]
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to update task execution state.' },
      { status: 500 }
    );
  }
}
