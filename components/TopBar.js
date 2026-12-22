'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export default function TopBar() {
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/services?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const hrmsUrl = process.env.NEXT_PUBLIC_HRMS_URL || 'https://hrms.bltech.in';
  const youtubeUrl = process.env.NEXT_PUBLIC_YOUTUBE_URL || 'https://youtube.com/@bltech';
  const instagramUrl = process.env.NEXT_PUBLIC_INSTAGRAM_URL || 'https://instagram.com/bltech';
  const twitterUrl = process.env.NEXT_PUBLIC_TWITTER_URL || 'https://x.com/bltech';
  const facebookUrl = process.env.NEXT_PUBLIC_FACEBOOK_URL || 'https://facebook.com/bltech';

  return (
    <div style={{ backgroundColor: '#07241b', color: '#d1fae5', borderBottom: '1px solid rgba(255,255,255,0.08)' }} className="py-2 px-3 text-xs">
      <div className="container d-flex flex-column flex-md-row align-items-center justify-content-between gap-2">

        {/* Support Contact */}
        <div className="d-none d-lg-flex align-items-center gap-3 text-emerald-100">
          <span><strong>Hotline:</strong> +91 98765 43210</span>
          <span>•</span>
          <span><strong>Email:</strong> support@bltech.in</span>
        </div>

        {/* Global Search Bar */}
        <form onSubmit={handleSearch} className="position-relative" style={{ minWidth: '260px', maxWidth: '360px', width: '100%' }}>
          <input
            type="text"
            placeholder="Search services, products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-control form-control-sm rounded-pill ps-4 pe-3 text-xs"
            style={{ backgroundColor: 'rgba(255,255,255,0.12)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
          />
          <Search size={14} className="position-absolute text-muted" style={{ left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
        </form>

        {/* Social Links & HRMS Link */}
        <div className="d-flex align-items-center gap-2">
          <span className="d-none d-sm-inline text-muted me-1">Follow:</span>

          {/* YouTube */}
          <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="text-light p-1" title="YouTube">
            <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
          </a>

          {/* Instagram */}
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="text-light p-1" title="Instagram">
            <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
            </svg>
          </a>

          {/* X (Twitter) */}
          <a href={twitterUrl} target="_blank" rel="noopener noreferrer" className="text-light p-1" title="X (Twitter)">
            <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
          </a>

          {/* Facebook */}
          <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className="text-light p-1" title="Facebook">
            <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036c-2.148 0-2.797 1.069-2.797 2.61v1.36h4.512l-.71 3.667h-3.802v7.98H9.101z"/>
            </svg>
          </a>

          {/* HRMS Redirection Link */}
          <a
            href={hrmsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-outline-light rounded-pill py-0 px-2 ms-2 text-xs d-flex align-items-center gap-1"
            style={{ fontSize: '11px', borderColor: 'rgba(255,255,255,0.3)' }}
          >
            <span>HRMS Portal</span>
            <span>↗</span>
          </a>
        </div>
      </div>
    </div>
  );
}
