'use client';

import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQS } from '../data/siteData';

export default function FAQ({ items = FAQS }) {
  const [openIndex, setOpenIndex] = useState(null);
  const baseId = useId();

  return (
    <div className="faq-list">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const buttonId = `${baseId}-question-${index}`;
        const panelId = `${baseId}-answer-${index}`;

        return (
          <div
            key={item.question}
            className={`faq-item${isOpen ? ' is-open' : ''}`}
          >
            <h3 className="faq-item__heading">
              <button
                type="button"
                id={buttonId}
                className="faq-item__button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
              >
                <span>{item.question}</span>
                <ChevronDown className="faq-item__icon" size={22} />
              </button>
            </h3>
            <div id={panelId} role="region" aria-labelledby={buttonId} className="faq-item__panel">
              <div className="faq-item__inner">
                <p>{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
