'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield, Lock, UserCheck, ArrowRight, Loader2 } from 'lucide-react';
import ServiceRequestForm from '../../components/ServiceRequestForm';

export default function ServiceRequestPage() {
  const router = useRouter();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkClientAuth() {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        if (res.ok) {
          const body = await res.json();
          if (body?.data?.email) {
            setSession(body.data);
          } else {
            setSession(null);
          }
        } else {
          setSession(null);
        }
      } catch {
        setSession(null);
      } finally {
        setLoading(false);
      }
    }
    checkClientAuth();
  }, []);

  if (loading) {
    return (
      <div className="container py-5 text-center text-white" style={{ minHeight: '60vh' }}>
        <Loader2 className="spinner-border text-success mb-3 mx-auto" size={32} />
        <p className="text-white-50">Verifying secure client session…</p>
      </div>
    );
  }

  // If NOT authenticated, show authentication barrier
  if (!session) {
    return (
      <div className="container py-5" style={{ minHeight: '75vh' }}>
        <div className="row justify-content-center">
          <div className="col-md-7 col-lg-5">
            <div
              className="card text-white text-center p-4 p-md-5"
              style={{
                backgroundColor: 'rgba(15, 23, 42, 0.85)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '20px',
                backdropFilter: 'blur(10px)',
              }}
            >
              <div
                className="rounded-circle d-inline-flex align-items-center justify-content-center mx-auto mb-3"
                style={{
                  width: '64px',
                  height: '64px',
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  color: '#86efac',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                }}
              >
                <Lock size={28} />
              </div>

              <span
                className="badge mb-2 mx-auto"
                style={{
                  backgroundColor: 'rgba(234, 179, 8, 0.15)',
                  color: '#fde047',
                  border: '1px solid rgba(234, 179, 8, 0.3)',
                }}
              >
                Enterprise Client Portal
              </span>

              <h1 className="h4 fw-bold mb-2 text-white">Client Authentication Required</h1>
              <p className="text-white-50 mb-4" style={{ fontSize: '14px', lineHeight: '1.6' }}>
                Service ticketing, warranty claims, and technician dispatch are restricted to registered enterprise clients. Please sign in to submit and track your service requests.
              </p>

              <div className="d-grid gap-2">
                <Link
                  href="/account?tab=signin&role=client&redirect=/service-request"
                  className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 py-2.5 rounded-pill fw-semibold"
                >
                  <span>Sign In to Client Portal</span>
                  <ArrowRight size={16} />
                </Link>

                <Link
                  href="/contact"
                  className="btn btn-outline-light py-2 rounded-pill mt-1"
                  style={{ fontSize: '13.5px' }}
                >
                  General Pre-Sales Inquiry
                </Link>
              </div>

              <div className="mt-4 pt-3 border-top border-secondary border-opacity-25 text-white-50 small">
                <Shield size={14} className="me-1 text-success" />
                Protected 256-Bit Encrypted Client Portal
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // If Authenticated as Client or Admin, show verified Service Request Form
  return (
    <div className="container py-5">
      {/* Session verification banner */}
      <div
        className="p-3 mb-4 rounded-3 d-flex flex-wrap align-items-center justify-content-between gap-3"
        style={{
          backgroundColor: 'rgba(16, 185, 129, 0.12)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
        }}
      >
        <div className="d-flex align-items-center gap-2 text-white" style={{ fontSize: '13.5px' }}>
          <UserCheck size={18} className="text-success" />
          <span>
            Logged in as <strong>{session.fullName || session.email}</strong> ({session.role || 'Enterprise Client'})
          </span>
        </div>
        <Link
          href={session.role === 'admin' ? '/admin/dashboard' : '/client/dashboard'}
          className="btn btn-sm btn-outline-light rounded-pill px-3"
          style={{ fontSize: '12px' }}
        >
          View My Dashboard &rarr;
        </Link>
      </div>

      <ServiceRequestForm initialClient={session} />
    </div>
  );
}
