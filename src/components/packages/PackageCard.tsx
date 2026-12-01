
import { ArrowRight, Check, Share2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBooking } from '@/context/booking-context';
import type { HealthPackage } from '@/types';
import { sharePage } from '@/utils/share';

export function PackageCard({ pkg }: { pkg: HealthPackage }) {
  const { openBooking } = useBooking();

  const handleShare = async () => {
  await sharePage({
    title: pkg.title,
    text: `Check out the ${pkg.title} health package at Q Labs Diagnostics.`,
    path: `/packages/${encodeURIComponent(pkg.id)}`,
  });
};

  return (
    <article className="card relative flex flex-col overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1 hover:border-brand-teal-200 hover:shadow-lift">

      {/* Clickable package details */}
      <Link
        to={`/packages/${pkg.id}`}
        className="flex flex-1 flex-col"
      >
        {pkg.imagePath ? (
          <div className="h-48 w-full overflow-hidden bg-brand-teal-50">
            <img
              src={pkg.imagePath}
              alt={pkg.title}
              className="h-full w-full object-cover transition duration-300 hover:scale-105"
              loading="lazy"
              onError={(event) => {
                event.currentTarget.style.display = 'none';
              }}
            />
          </div>
        ) : null}

        <div className="flex flex-1 flex-col p-7">
          <h3 className="text-xl font-bold text-brand-blue-700">
            {pkg.title}
          </h3>

          <p className="mt-2 text-sm leading-6 text-muted">
            {pkg.description}
          </p>

          <div className="mt-4">
            <span className="inline-flex rounded-full bg-brand-teal-50 px-3 py-1 text-xs font-semibold text-brand-teal-700">
              {pkg.testCount} tests included
            </span>
          </div>

          <ul className="mt-6 space-y-3">
            {pkg.highlights.map((item, index) => (
              <li
                key={`${item}-${index}`}
                className="flex items-start gap-2.5 text-sm text-ink"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-teal-50 text-brand-teal-600">
                  <Check size={12} strokeWidth={3} />
                </span>

                <span>{item}</span>
              </li>
            ))}
          </ul>

          <p className="mt-auto pt-4 text-sm font-semibold text-brand-blue-700">
            View package details <ArrowRight size={15} className="inline" />
          </p>
        </div>
      </Link>

      {/* Price and booking button */}
      <div className="px-7 pb-7">
        <div className="flex items-center justify-between gap-3">
  <span className="text-3xl font-bold text-brand-blue-700">
    ₹{pkg.price.toLocaleString('en-IN')}
  </span>

  <button
    type="button"
    onClick={handleShare}
    aria-label={`Share ${pkg.title}`}
    className="inline-flex items-center gap-2 rounded-full border border-brand-teal-200 px-4 py-2 text-sm font-semibold text-brand-teal-700 transition hover:bg-brand-teal-50"
  >
    <Share2 size={16} />
    Share
  </button>
</div>

        <p className="mt-1 text-xs font-semibold text-brand-green-600">
          {pkg.testCount} diagnostic tests in this package
        </p>

        <button
          onClick={() => openBooking(pkg.id)}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand-blue-700 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-blue-800"
        >
          Book package
          <ArrowRight size={16} />
        </button>
      </div>
    </article>
  );
}
