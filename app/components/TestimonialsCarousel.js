
'use client';

import { useEffect, useState } from 'react';
import { Quote, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { TESTIMONIALS } from '../../data/siteData';

export default function TestimonialsCarousel() {
  const [testimonials, setTestimonials] = useState(TESTIMONIALS);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadApprovedReviews() {
      try {
        const response = await fetch('/api/reviews', {
          cache: 'no-store',
          signal: controller.signal,
        });

        if (!response.ok) return;

        const result = await response.json();

        if (!Array.isArray(result.data)) return;

        const approvedReviews = result.data.filter(
          (review) =>
            typeof review.id === 'string' &&
            typeof review.name === 'string' &&
            typeof review.quote === 'string' &&
            review.quote.trim()
        );

        if (!controller.signal.aborted) {
          setTestimonials([
            ...TESTIMONIALS,
            ...approvedReviews,
          ]);
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          // Keep existing static testimonials if the API is unavailable.
        }
      }
    }

    loadApprovedReviews();

    return () => controller.abort();
  }, []);

  if (!testimonials.length) return null;

  const safeIndex = currentIndex % testimonials.length;
  const current = testimonials[safeIndex];

  const showPrevious = () => {
    setCurrentIndex((prev) =>
      (prev - 1 + testimonials.length) % testimonials.length
    );
  };

  const showNext = () => {
    setCurrentIndex((prev) =>
      (prev + 1) % testimonials.length
    );
  };

  return (
    <div className="testimonial-carousel">
      <div className="testimonial-carousel__navigation">
        <button
          type="button"
          className="testimonial-carousel__arrow"
          onClick={showPrevious}
          aria-label="Previous testimonial"
          disabled={testimonials.length < 2}
        >
          <ChevronLeft size={24} />
        </button>

        <button
          type="button"
          className="testimonial-carousel__arrow"
          onClick={showNext}
          aria-label="Next testimonial"
          disabled={testimonials.length < 2}
        >
          <ChevronRight size={24} />
        </button>
      </div>

      <div
        className="testimonial-carousel__content"
        key={current.id}
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="testimonial-carousel__quote-icon">
          <Quote size={48} strokeWidth={2.5} />
        </div>

        {current.rating ? (
          <div className="testimonial-carousel__rating" aria-label={`${current.rating} out of 5 stars`}>
            {Array.from({ length: 5 }, (_, index) => (
              <Star
                key={index}
                size={17}
                fill={index < current.rating ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            ))}
          </div>
        ) : null}

        {current.title ? (
          <h3 className="testimonial-carousel__review-title">
            {current.title}
          </h3>
        ) : null}

        <blockquote className="testimonial-carousel__quote">
          {current.quote}
        </blockquote>

        <div className="testimonial-carousel__author">
          <span className="testimonial-carousel__author-line" />
          <div>
            <h3>{current.name}</h3>

            {current.role && (
              <p>{current.role}</p>
            )}

            {current.company && (
              <span>{current.company}</span>
            )}
          </div>
        </div>
      </div>

      <div className="testimonial-carousel__dots">
        {testimonials.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className={`testimonial-carousel__dot ${
              safeIndex === index ? 'active' : ''
            }`}
            onClick={() => setCurrentIndex(index)}
            aria-label={`Show testimonial ${index + 1}`}
            aria-current={safeIndex === index ? 'true' : undefined}
          />
        ))}
      </div>
    </div>
  );
}
