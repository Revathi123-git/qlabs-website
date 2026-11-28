
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Clock3,
  Droplets,
  FlaskConical,
  ShieldCheck,
} from 'lucide-react';

import { supabase } from '@/lib/supabase';
import { useBooking } from '@/context/booking-context';
import { usePageSEO } from '@/lib/usePageSEO';

interface TestDetail {
  id: string;
  name: string;
  description: string | null;
  selling_price: number;
  report_turnaround_hours: number | null;
  sample_type: string | null;
  image_path: string | null;
}

function getTurnaround(hours: number | null): string {
  if (hours === null) return 'To be confirmed';
  if (hours === 0) return 'Same day';
  if (hours < 24) return `${hours} hours`;

  const days = hours / 24;
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

function getImageUrl(path: string | null): string | null {
  if (!path) return null;

  if (path.startsWith('http')) return path;

  return supabase.storage
    .from('catalogue-images')
    .getPublicUrl(path).data.publicUrl;
}

export function TestDetailPage() {
  const { testId } = useParams<{ testId: string }>();
  const { openBooking } = useBooking();

  const [test, setTest] = useState<TestDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  usePageSEO({
    title: test
      ? `${test.name} | Q Labs Diagnostics`
      : 'Test Details | Q Labs Diagnostics',
    description:
      test?.description ||
      'View diagnostic test information, sample details and pricing at Q Labs Diagnostics.',
    path: `/tests/${testId ?? ''}`,
  });

  useEffect(() => {
    let cancelled = false;

    async function loadTest() {
      if (!testId) {
        setError('Test not found.');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('tests')
        .select(
          'id, name, description, selling_price, report_turnaround_hours, sample_type, image_path',
        )
        .eq('id', testId)
        .eq('is_active', true)
        .maybeSingle();

      if (cancelled) return;

      if (fetchError) {
        console.error('Test details loading error:', fetchError);
        setError('Unable to load test details. Please try again.');
        setIsLoading(false);
        return;
      }

      if (!data) {
        setError('This test is currently unavailable or does not exist.');
        setIsLoading(false);
        return;
      }

      setTest(data as TestDetail);
      setIsLoading(false);
    }

    loadTest();

    return () => {
      cancelled = true;
    };
  }, [testId]);

  if (isLoading) {
    return (
      <main className="mx-auto max-w-[1100px] px-5 py-24 text-center">
        <p className="text-sm text-muted" role="status">
          Loading test details...
        </p>
      </main>
    );
  }

  if (error || !test) {
    return (
      <main className="mx-auto max-w-[1100px] px-5 py-24 text-center">
        <FlaskConical
          size={42}
          className="mx-auto text-brand-teal-500"
        />
        <h1 className="mt-5 text-xl font-bold text-brand-blue-700">
          Test details unavailable
        </h1>
        <p className="mt-2 text-sm text-muted">
          {error || 'The requested test could not be found.'}
        </p>
        <Link
          to="/tests"
          className="btn-primary mt-6 inline-flex"
        >
          Browse all tests
        </Link>
      </main>
    );
  }

  const imageUrl = getImageUrl(test.image_path);
  const turnaround = getTurnaround(
    test.report_turnaround_hours,
  );

  return (
    <main className="bg-canvas">
      {/* Breadcrumb */}
      <div className="mx-auto max-w-[1240px] px-5 pt-7 lg:px-8">
        <Link
          to="/tests"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand-teal-700 hover:text-brand-blue-700"
        >
          <ArrowLeft size={17} />
          Back to all tests
        </Link>
      </div>

      {/* Main test information */}
      <section className="mx-auto max-w-[1240px] px-5 py-8 lg:px-8">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_370px]">

          {/* Test information */}
          <div className="card overflow-hidden">
            {imageUrl && (
              <div className="h-64 overflow-hidden bg-brand-teal-50">
                <img
                  src={imageUrl}
                  alt={test.name}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-9">
              <span className="rounded-full bg-brand-teal-50 px-3 py-1.5 text-xs font-bold text-brand-teal-700">
                Diagnostic Test
              </span>

              <h1 className="mt-5 text-2xl font-bold text-brand-blue-700 sm:text-3xl">
                {test.name}
              </h1>

              {test.description && (
                <p className="mt-4 text-sm leading-7 text-muted">
                  {test.description}
                </p>
              )}

              <div className="mt-8 grid gap-4 sm:grid-cols-2">

                <div className="rounded-2xl bg-brand-teal-50 p-5">
                  <Droplets
                    size={23}
                    className="text-brand-teal-600"
                  />
                  <p className="mt-3 text-xs font-semibold text-muted">
                    Sample Type
                  </p>
                  <p className="mt-1 font-bold text-ink">
                    {test.sample_type || 'To be confirmed'}
                  </p>
                </div>

                <div className="rounded-2xl bg-brand-teal-50 p-5">
                  <Clock3
                    size={23}
                    className="text-brand-teal-600"
                  />
                  <p className="mt-3 text-xs font-semibold text-muted">
                    Report Turnaround
                  </p>
                  <p className="mt-1 font-bold text-ink">
                    {turnaround}
                  </p>
                </div>

              </div>

              {/* About the test */}
              <div className="mt-10 border-t border-line pt-8">
                <h2 className="text-xl font-bold text-brand-blue-700">
                  About {test.name}
                </h2>

                <p className="mt-4 text-sm leading-7 text-muted">
                  {test.description ||
                    'Please contact Q Labs Diagnostics for more information about this test.'}
                </p>
              </div>

              {/* Sample information */}
              <div className="mt-8 border-t border-line pt-8">
                <h2 className="text-xl font-bold text-brand-blue-700">
                  Sample Information
                </h2>

                <div className="mt-5 flex items-start gap-3">
                  <ShieldCheck
                    size={21}
                    className="shrink-0 text-brand-teal-600"
                  />
                  <div>
                    <p className="font-semibold text-ink">
                      Sample type
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      {test.sample_type || 'Please enquire with our team.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Booking panel */}
          <aside className="card p-6 lg:sticky lg:top-28">
            <p className="text-sm font-semibold text-muted">
              Test Price
            </p>

            <p className="mt-2 text-3xl font-bold text-brand-blue-700">
              ₹{Number(test.selling_price).toLocaleString('en-IN')}
            </p>

            <p className="mt-2 text-xs text-muted">
              Final booking price as displayed in the catalogue.
            </p>

            <button
              type="button"
              onClick={() => openBooking(test.id)}
              className="btn-primary mt-7 flex w-full items-center justify-center gap-2"
            >
              Book This Test
              <ArrowRight size={17} />
            </button>

            <div className="mt-6 space-y-4 border-t border-line pt-5">
              <div className="flex items-center gap-3 text-sm text-muted">
                <FlaskConical
                  size={18}
                  className="text-brand-teal-600"
                />
                Diagnostic laboratory test
              </div>

              <div className="flex items-center gap-3 text-sm text-muted">
                <Clock3
                  size={18}
                  className="text-brand-teal-600"
                />
                Reports: {turnaround}
              </div>

              <div className="flex items-center gap-3 text-sm text-muted">
                <Droplets
                  size={18}
                  className="text-brand-teal-600"
                />
                Sample: {test.sample_type || 'To be confirmed'}
              </div>
            </div>

            <Link
              to="/contact"
              className="mt-6 block text-center text-sm font-semibold text-brand-teal-700 hover:text-brand-blue-700"
            >
              Have questions? Contact us
            </Link>
          </aside>
        </div>
      </section>
    </main>
  );
}
