
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

import { PageHeader } from '@/components/layout/PageHeader';
import { useBooking } from '@/context/booking-context';
import { supabase } from '@/lib/supabase';
import { usePageSEO } from '@/lib/usePageSEO';
import type { HealthPackage } from '@/types';

interface PackageRow {
  id: string;
  package_name: string;
  description: string | null;
  price: number;
  image_path: string | null;
  report_time: string | null;
  recommended_gender: string | null;
  sample_type: string | null;
  fasting: string | null;
  min_age: number | null;
  max_age: number | null;
}

interface PackageItemRow {
  package_id: string;
  test_id: string | null;
  display_name: string;
  display_order: number;
}

interface TestRow {
  id: string;
  name: string;
}

function getPackageImageUrl(imagePath: string | null): string | null {
  if (!imagePath) return null;

  if (/^https?:\/\//i.test(imagePath)) {
    return imagePath;
  }

  const { data } = supabase.storage
    .from('catalogue-images')
    .getPublicUrl(imagePath);

  return data.publicUrl;
}

export function PackageDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { openBooking } = useBooking();

  const [pkg, setPkg] = useState<HealthPackage | null>(null);
  const [packageInfo, setPackageInfo] = useState<PackageRow | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  usePageSEO({
    title: pkg
      ? `${pkg.title} | Q Labs Diagnostics`
      : 'Health Package Details | Q Labs Diagnostics',
    description:
      pkg?.description ??
      'View health package details and included diagnostic tests at Q Labs Diagnostics.',
    path: id ? `/packages/${id}` : '/packages',
  });

  useEffect(() => {
    let cancelled = false;

    async function loadPackage() {
      if (!id) {
        setError('Package not found.');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);
      setPkg(null);
      setPackageInfo(null);

      try {
        // 1. Fetch selected active package and its additional information.
        const { data: packageData, error: packageError } = await supabase
          .from('test_packages')
          .select(`
            id,
            package_name,
            description,
            price,
            image_path,
            report_time,
            recommended_gender,
            sample_type,
            fasting,
            min_age,
            max_age
          `)
          .eq('id', id)
          .eq('is_active', true)
          .maybeSingle();

        if (packageError) throw packageError;

        if (!packageData) {
          if (!cancelled) {
            setPkg(null);
            setPackageInfo(null);
            setError('This health package is not available.');
          }
          return;
        }

        const packageRow = packageData as PackageRow;

        // Save additional package information.
        if (!cancelled) {
          setPackageInfo(packageRow);
        }

        // 2. Fetch package items.
        const { data: itemData, error: itemError } = await supabase
          .from('package_items')
          .select('package_id, test_id, display_name, display_order')
          .eq('package_id', id)
          .order('display_order', { ascending: true });

        if (itemError) throw itemError;

        if (cancelled) return;

        const items = (itemData ?? []) as PackageItemRow[];

        // 3. Fetch linked test names.
        const testIds = [
          ...new Set(
            items
              .map((item) => item.test_id)
              .filter((testId): testId is string => Boolean(testId)),
          ),
        ];

        let testRows: TestRow[] = [];

        if (testIds.length > 0) {
          const { data: testData, error: testError } = await supabase
            .from('tests')
            .select('id, name')
            .in('id', testIds);

          if (testError) throw testError;

          testRows = (testData ?? []) as TestRow[];
        }

        if (cancelled) return;

        const testsById = new Map(
          testRows.map((test) => [test.id, test]),
        );

        // 4. Build the included tests list.
        const highlights = items.map((item) => {
          if (item.test_id) {
            return testsById.get(item.test_id)?.name || item.display_name;
          }

          return item.display_name;
        });

        // 5. Map database data to HealthPackage.
        const mappedPackage: HealthPackage = {
          id: packageRow.id,
          title: packageRow.package_name,
          description:
            packageRow.description ?? 'A curated group of diagnostic tests.',
          price: Number(packageRow.price),
          testCount: highlights.length,
          highlights,
          imagePath: getPackageImageUrl(packageRow.image_path),
        };

        if (!cancelled) {
          setPkg(mappedPackage);
        }
      } catch (err) {
        console.error('Package detail loading error:', err);

        if (!cancelled) {
          setError('Unable to load this package. Please try again later.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadPackage();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (isLoading) {
    return (
      <main>
        <div className="py-24 text-center text-sm text-muted">
          Loading package details...
        </div>
      </main>
    );
  }

  if (error || !pkg) {
    return (
      <main className="mx-auto max-w-[1240px] px-5 py-20 lg:px-8">
        <div className="card rounded-3xl py-16 text-center">
          <h2 className="text-xl font-bold text-ink">
            {error || 'Package not found'}
          </h2>

          <Link
            to="/packages"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-blue-700 px-6 py-3 text-sm font-semibold text-white"
          >
            <ArrowLeft size={16} />
            Back to packages
          </Link>
        </div>
      </main>
    );
  }

  const recommendedAge =
    packageInfo?.min_age != null || packageInfo?.max_age != null
      ? `${packageInfo.min_age ?? 'Any'} - ${packageInfo.max_age ?? 'Any'} years`
      : null;

  const packageDetails = [
    {
      label: 'Report time',
      value: packageInfo?.report_time,
    },
    {
      label: 'Recommended gender',
      value: packageInfo?.recommended_gender,
    },
    {
      label: 'Sample type',
      value: packageInfo?.sample_type,
    },
    {
      label: 'Fasting',
      value: packageInfo?.fasting,
    },
    {
      label: 'Recommended age',
      value: recommendedAge,
    },
  ];

  return (
    <main>
      <PageHeader
        eyebrow="Health package details"
        title={pkg.title}
        description={pkg.description}
      />

      <section className="mx-auto max-w-[1100px] px-5 py-12 lg:px-8">
        <Link
          to="/packages"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-brand-blue-700 hover:underline"
        >
          <ArrowLeft size={16} />
          All health packages
        </Link>

        <div className="grid gap-10 md:grid-cols-2">
          {/* Package image */}
          <div>
            {pkg.imagePath ? (
              <img
                src={pkg.imagePath}
                alt={pkg.title}
                className="h-80 w-full rounded-3xl object-cover"
              />
            ) : (
              <div className="flex h-80 items-center justify-center rounded-3xl bg-brand-teal-50 text-brand-blue-700">
                Health Package
              </div>
            )}
          </div>

          {/* Package information */}
          <div className="flex flex-col">
            <span className="w-fit rounded-full bg-brand-teal-50 px-4 py-2 text-xs font-semibold text-brand-teal-700">
              {pkg.testCount} tests included
            </span>

            <h2 className="mt-5 text-3xl font-bold text-brand-blue-700">
              {pkg.title}
            </h2>

            <p className="mt-4 leading-7 text-muted">
              {pkg.description}
            </p>

            <div className="mt-8">
              <p className="text-sm text-muted">Package price</p>
              <p className="mt-1 text-4xl font-bold text-brand-blue-700">
                ₹{pkg.price.toLocaleString('en-IN')}
              </p>
            </div>

            <button
              onClick={() => openBooking(pkg.id)}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-brand-blue-700 px-6 py-4 text-sm font-semibold text-white transition hover:bg-brand-blue-800"
            >
              Book this package
              <ArrowRight size={17} />
            </button>
          </div>
        </div>

        {/* Additional package details */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-brand-blue-700">
            Package information
          </h2>

          <p className="mt-2 text-sm text-muted">
            Important information about this health package.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {packageDetails.map((detail) => (
              <div
                key={detail.label}
                className="rounded-2xl border border-line bg-white p-5"
              >
                <p className="text-sm text-muted">
                  {detail.label}
                </p>

                <p className="mt-2 text-base font-semibold text-brand-blue-700">
                  {detail.value || 'Not specified'}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Included tests */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-brand-blue-700">
            Tests included in this package
          </h2>

          <p className="mt-2 text-sm text-muted">
            This package includes {pkg.testCount} diagnostic tests.
          </p>

          {pkg.highlights.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {pkg.highlights.map((item, index) => (
                <div
                  key={`${item}-${index}`}
                  className="flex items-start gap-3 rounded-2xl border border-line bg-white p-5"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-teal-50 text-brand-teal-600">
                    <Check size={14} strokeWidth={3} />
                  </span>

                  <span className="text-sm font-medium text-ink">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-6 text-sm text-muted">
              Package test information is not currently available.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
