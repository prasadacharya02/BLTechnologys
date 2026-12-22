'use client';

import React from 'react';
import Link from 'next/link';
import AdminCatalogCMS from '@/components/admin/AdminCatalogCMS';

export default function AdminCatalogPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans antialiased">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin/dashboard" className="text-lg font-black tracking-tight text-white hover:text-blue-400">
              BL <span className="text-blue-500">TECHNOLOGIES</span>
            </Link>
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-400 text-xs font-semibold">
              Admin CMS Control
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/products"
              target="_blank"
              className="px-3.5 py-1.5 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 hover:bg-blue-600 hover:text-white text-xs font-semibold transition-all flex items-center gap-1.5"
            >
              <span>View Public Store</span>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </Link>
            <Link
              href="/admin/dashboard"
              className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
            >
              Back to Overview
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <div className="text-xs text-blue-400 font-mono font-semibold tracking-wider uppercase mb-1">
            Enterprise Content Management
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Live Catalog, Services & OEM Brand Manager
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your hardware inventory, service categories, pricing models, and brand partnerships with real-time propagation across the website.
          </p>
        </div>

        {/* Embedded CMS Component */}
        <AdminCatalogCMS />
      </main>
    </div>
  );
}
