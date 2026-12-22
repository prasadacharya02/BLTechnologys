'use client';

import { ArrowUp } from 'lucide-react';

export default function BackToTopButton() {
  return (
    <button
      type="button"
      className="btn-bl btn-bl--outline-light btn-bl--sm"
      onClick={() => {
        const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }}
      aria-label="Back to top"
    >
      <ArrowUp size={16} />
      Top
    </button>
  );
}
