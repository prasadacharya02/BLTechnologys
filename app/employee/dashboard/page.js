'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function EmployeeDashboard() {
  const router = useRouter();
  const [employee, setEmployee] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [selectedTaskForModal, setSelectedTaskForModal] = useState(null);
  const [modalAction, setModalAction] = useState('UPDATE_STATUS'); // 'UPDATE_STATUS' | 'VIEW_PROOF'
  const [closureRemark, setClosureRemark] = useState('');
  const [submittingStatus, setSubmittingStatus] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // 1. Verify Authentication on Mount
  useEffect(() => {
    const rawAuth = localStorage.getItem('bltech_employee_auth');
    if (!rawAuth) {
      router.push('/employee/login');
      return;
    }
    try {
      const parsed = JSON.parse(rawAuth);
      setEmployee(parsed);
      loadTasks(parsed.id);
    } catch (e) {
      router.push('/employee/login');
    }
  }, [router]);

  // 2. Fetch Tasks for Employee
  const loadTasks = async (empId) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/employee/tasks?employeeId=${encodeURIComponent(empId)}`);
      const data = await res.json();
      if (data.success && data.tasks) {
        setTasks(data.tasks);
      }
    } catch (err) {
      console.error('Failed to load employee tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('bltech_employee_auth');
    router.push('/employee/login');
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  // 3. Update Task Status
  const handleUpdateStatus = async (taskId, newStatus) => {
    setSubmittingStatus(true);
    try {
      const res = await fetch('/api/employee/tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId,
          status: newStatus,
          closureNotes: closureRemark.trim() || undefined
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Task ${taskId} successfully updated to "${newStatus}"!`);
        setSelectedTaskForModal(null);
        setClosureRemark('');
        // Reload tasks list
        if (employee) loadTasks(employee.id);
      } else {
        alert(data.message || 'Failed to update task.');
      }
    } catch (err) {
      alert('Error updating status. Please check connectivity.');
    } finally {
      setSubmittingStatus(false);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (activeFilter === 'ALL') return true;
    return t.status.toLowerCase() === activeFilter.toLowerCase();
  });

  const totalAssigned = tasks.length;
  const inProgressCount = tasks.filter((t) => t.status === 'In-Progress').length;
  const completedCount = tasks.filter((t) => t.status === 'Completed').length;
  const pendingCount = tasks.filter((t) => t.status === 'Assigned').length;

  if (!employee) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        <div className="flex items-center gap-3">
          <svg className="animate-spin h-6 w-6 text-blue-500" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <span>Authenticating employee credentials...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans antialiased">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-emerald-400 animate-slide-in">
          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-lg font-black tracking-tight text-white hover:text-blue-400">
              BL <span className="text-blue-500">TECHNOLOGIES</span>
            </Link>
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold">
              Field Staff Hub
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden md:block">
              <div className="text-sm font-bold text-slate-100">{employee.fullName}</div>
              <div className="text-xs text-slate-400 font-mono">{employee.id} &bull; {employee.roleApplied}</div>
            </div>
            <button
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-400 border border-slate-700 hover:border-red-500/40 text-xs font-semibold transition-all flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Dashboard Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Welcome & Profile Summary Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950/40 to-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-xl">
          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  Active & Onboarded
                </span>
                <span className="text-xs text-slate-400 font-mono">Location: {employee.city}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                Welcome back, {employee.fullName}
              </h1>
              <p className="mt-1 text-sm text-slate-300 max-w-2xl">
                Assigned Role: <strong className="text-blue-400">{employee.roleApplied}</strong>. Below are your assigned customer tickets, location maps, and field work status controls.
              </p>
            </div>

            {/* KYC summary cards */}
            <div className="flex flex-wrap gap-3 bg-slate-950/60 border border-slate-800 p-3.5 rounded-xl text-xs">
              <div>
                <span className="text-slate-500 block">Verified PAN</span>
                <span className="font-mono font-bold text-slate-200">{employee.panNumber || 'ABCDE1234F'}</span>
              </div>
              <div className="border-l border-slate-800 pl-3">
                <span className="text-slate-500 block">Aadhaar UID</span>
                <span className="font-mono font-bold text-slate-200">
                  {employee.aadhaarNumber ? `•••• •••• ${employee.aadhaarNumber.slice(-4)}` : '•••• 9012'}
                </span>
              </div>
              <div className="border-l border-slate-800 pl-3">
                <span className="text-slate-500 block">Phone</span>
                <span className="font-semibold text-slate-200">{employee.phone}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Task Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Assigned</div>
            <div className="text-2xl font-black text-white mt-1">{totalAssigned}</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">Pending Acceptance</div>
            <div className="text-2xl font-black text-amber-400 mt-1">{pendingCount}</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="text-xs font-bold text-blue-400 uppercase tracking-wider">In-Progress</div>
            <div className="text-2xl font-black text-blue-400 mt-1">{inProgressCount}</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Completed Jobs</div>
            <div className="text-2xl font-black text-emerald-400 mt-1">{completedCount}</div>
          </div>
        </div>

        {/* Work Orders List Header & Filter Tabs */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>My Assigned Work Orders</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-600/20 text-blue-400 font-semibold">
                  {filteredTasks.length} Tickets
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Review client location, defect pictures, and update service progress in real time.
              </p>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-medium">
              {['ALL', 'Assigned', 'In-Progress', 'Completed'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveFilter(tab)}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    activeFilter === tab
                      ? 'bg-blue-600 text-white shadow-md font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Tasks Grid */}
          {loading ? (
            <div className="py-16 text-center text-slate-500">
              <svg className="animate-spin h-8 w-8 mx-auto text-blue-500 mb-2" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              <span>Synchronizing assigned tasks...</span>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-2xl p-12 text-center text-slate-400">
              <svg className="w-12 h-12 mx-auto text-slate-600 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <h3 className="text-base font-semibold text-slate-200">No work orders matching this filter</h3>
              <p className="text-xs text-slate-500 mt-1">
                New work orders assigned to you by administrators will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTasks.map((task) => {
                const isCompleted = task.status === 'Completed';
                const isInProgress = task.status === 'In-Progress';

                return (
                  <div
                    key={task.taskId}
                    className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg flex flex-col justify-between transition-all"
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded border border-blue-500/30">
                            {task.taskId}
                          </span>
                          <span className="text-xs text-slate-500 font-mono">{task.ticketId}</span>
                        </div>
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                            isCompleted
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                              : isInProgress
                              ? 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                              : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                          }`}
                        >
                          {task.status}
                        </span>
                      </div>

                      {/* Service Title */}
                      <h3 className="text-base font-bold text-slate-100 mb-1">{task.serviceType}</h3>
                      <div className="inline-block text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 mb-3">
                        {task.category}
                      </div>

                      {/* Work Notes / Problem */}
                      {task.workNotes && (
                        <div className="mb-4 bg-slate-950 border border-slate-800/80 rounded-xl p-3 text-xs text-slate-300">
                          <strong className="text-slate-400 block mb-1">Issue Details / Notes:</strong>
                          {task.workNotes}
                        </div>
                      )}

                      {/* Client Info & Address */}
                      <div className="space-y-2 text-xs text-slate-300 mb-4">
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-slate-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          <span className="font-semibold text-slate-200">{task.customerName}</span>
                          <span className="text-slate-500">&bull;</span>
                          <a href={`tel:${task.customerPhone}`} className="text-blue-400 hover:underline">
                            {task.customerPhone}
                          </a>
                        </div>
                        <div className="flex items-start gap-2">
                          <svg className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span className="text-slate-400 leading-relaxed">{task.address}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Toolbar */}
                    <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {/* GPS Directions Link */}
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            task.coordinates || task.address
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
                        >
                          <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                          </svg>
                          <span>GPS Route</span>
                        </a>

                        {/* Defect Photo View if present */}
                        {task.issuePhotoUrl && (
                          <button
                            onClick={() => {
                              setSelectedTaskForModal(task);
                              setModalAction('VIEW_PROOF');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-blue-400 border border-slate-700 flex items-center gap-1.5 transition-colors"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span>Client Photo</span>
                          </button>
                        )}
                      </div>

                      {/* Status Action Buttons */}
                      <button
                        onClick={() => {
                          setSelectedTaskForModal(task);
                          setModalAction('UPDATE_STATUS');
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all flex items-center gap-1.5"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        <span>Update Progress</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Action / Photo Modal */}
      {selectedTaskForModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-white text-base">
                  {modalAction === 'VIEW_PROOF' ? 'Customer Defect Photo' : 'Update Work Progress'}
                </h3>
                <span className="text-xs text-slate-400 font-mono">
                  {selectedTaskForModal.taskId} &bull; {selectedTaskForModal.serviceType}
                </span>
              </div>
              <button
                onClick={() => setSelectedTaskForModal(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-5">
              {modalAction === 'VIEW_PROOF' ? (
                <div>
                  <img
                    src={selectedTaskForModal.issuePhotoUrl}
                    alt="Customer Defect Photo"
                    className="w-full h-72 object-cover rounded-xl border border-slate-800 mb-4"
                  />
                  <button
                    onClick={() => setSelectedTaskForModal(null)}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold"
                  >
                    Close Image
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      Change Ticket Status
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['Assigned', 'In-Progress', 'Completed'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleUpdateStatus(selectedTaskForModal.taskId, st)}
                          disabled={submittingStatus}
                          className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                            selectedTaskForModal.status === st
                              ? 'bg-blue-600 border-blue-500 text-white shadow-md'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      Technician Execution Remarks / Closure Notes
                    </label>
                    <textarea
                      rows="3"
                      value={closureRemark}
                      onChange={(e) => setClosureRemark(e.target.value)}
                      placeholder="Add parts replaced, diagnostics performed, or client sign-off remarks..."
                      className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl p-3 text-xs text-white placeholder-slate-600 outline-none"
                    ></textarea>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedTaskForModal(null)}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={submittingStatus || !closureRemark.trim()}
                      onClick={() =>
                        handleUpdateStatus(selectedTaskForModal.taskId, selectedTaskForModal.status)
                      }
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold disabled:opacity-50"
                    >
                      {submittingStatus ? 'Saving...' : 'Save Remarks'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
