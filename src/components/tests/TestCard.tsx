
import { useState } from 'react';
import {
  ArrowRight,
  Clock3,
  FlaskConical,
  Droplets,
  Share2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '@/context/booking-context';
import type { LabTest } from '@/types';
import { sharePage } from '@/utils/share';

export function TestCard({ test }: { test: LabTest }) {
  const { openBooking } = useBooking();
  const navigate = useNavigate();

  const [expanded, setExpanded] = useState(false);

  const description = test.shortDescription?.trim() || '';
  const previewLength = 140;
  const needsExpansion = description.length > previewLength;

  // Create a readable URL from the test name.
  const slug = test.name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  // Navigate to the dedicated test details page.
  const handleCardClick = () => {


    navigate(`/tests/${slug}/${encodeURIComponent(test.id)}`);
  };

  const handleShare = async (
  event: React.MouseEvent<HTMLButtonElement>
) => {
  event.stopPropagation();

  await sharePage({
    title: test.name,
    text: `Check out ${test.name} at Q Labs Diagnostics.`,
    path: `/tests/${slug}/${encodeURIComponent(test.id)}`,
  });
};

  // Support keyboard navigation.
  const handleCardKeyDown = (
    event: React.KeyboardEvent<HTMLElement>
  ) => {
    if (event.target !== event.currentTarget) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleCardClick();
    }
  };

  return (
    <article
      role="link"
      tabIndex={0}
      aria-label={`View details for ${test.name}`}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      className="group card flex min-w-0 w-full cursor-pointer flex-col overflow-hidden p-6 transition duration-300 hover:-translate-y-1 hover:border-brand-teal-200 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal-500"
    >
      {/* TEST IMAGE */}
      {/* TEST CATEGORY */}
<div className="flex items-center">
  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal-50 px-3 py-1.5 text-xs font-semibold text-brand-teal-700">
    <FlaskConical size={14} />
    {test.category}
  </span>
</div>

  {/* TEST NAME */}
<h3 className="mt-5 text-base font-bold leading-snug text-ink">
  {test.name}
</h3>

{/* TEST DESCRIPTION */}
{/* TEST DESCRIPTION */}
{description ? (
  <div className="mt-4 rounded-xl border border-brand-teal-100 bg-brand-teal-50/60 p-3">
    <p className="min-w-0 break-words text-sm leading-relaxed text-muted [overflow-wrap:anywhere]">
      {expanded || !needsExpansion ? (
        description
      ) : (
        <>
          {description.slice(0, previewLength).trimEnd()}...
        </>
      )}

      {needsExpansion && (
        <>
          {' '}
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setExpanded((previous) => !previous);
            }}
            aria-expanded={expanded}
            className="inline whitespace-nowrap font-semibold text-brand-teal-700 hover:text-brand-blue-700"
          >
            {expanded ? 'Read less ↑' : 'Read more ↓'}
          </button>
        </>
      )}
    </p>
  </div>
) : (
  <div className="mt-4 flex min-h-[76px] flex-col justify-center rounded-xl border border-brand-teal-100 bg-brand-teal-50/60 px-4 py-3">
    <div className="flex items-center gap-2 text-brand-teal-700">
      <FlaskConical size={18} />
      <span className="text-sm font-semibold">
        Q Labs Diagnostics
      </span>
    </div>

    <p className="mt-1 text-xs text-muted">
      Reliable testing.
    </p>
  </div>
)}

      {/* TEST DETAILS */}
      <dl className="mt-4 space-y-3 text-xs text-muted">
        <div className="flex items-center gap-2">
          <Droplets
            size={14}
            className="shrink-0 text-brand-teal-500"
          />
          <dt className="font-semibold text-ink">Sample:</dt>
          <dd>{test.sampleType || 'To be confirmed'}</dd>
        </div>

        <div className="flex items-center gap-2">
          <Clock3
            size={14}
            className="shrink-0 text-brand-teal-500"
          />
          <dt className="sr-only">Turnaround</dt>
          <dd>Report in {test.turnaround.toLowerCase()}</dd>
        </div>
      </dl>

      {/* PRICE AND BOOKING */}
      {/* PRICE, SHARE AND BOOKING */}
<div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-5">
  <p className="text-2xl font-bold text-brand-blue-700">
    ₹{test.price.toLocaleString('en-IN')}
  </p>

  <div className="flex items-center gap-2">
    <button
      type="button"
      onClick={handleShare}
      aria-label={`Share ${test.name}`}
      className="relative z-10 inline-flex items-center gap-1.5 rounded-full border border-brand-teal-200 px-3 py-2 text-sm font-semibold text-brand-teal-700 transition hover:bg-brand-teal-50"
    >
      <Share2 size={16} />
      Share
    </button>

    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        openBooking(test.id);
      }}
      className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-brand-teal-50 px-4 py-2 text-sm font-semibold text-brand-teal-700 transition hover:bg-brand-teal-500 hover:text-white"
    >
      Book
      <ArrowRight size={15} />
    </button>
  </div>
</div>
    </article>
  );
}
