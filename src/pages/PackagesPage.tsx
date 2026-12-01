
import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  LayoutGrid,
  Baby,
  Ribbon,
  Droplet,
  Thermometer,
  ShieldCheck,
  Stethoscope,
  HeartPulse,
  Activity,
  Microscope,
  Dna,
  Brain,
  Bone,
  Scan,
  ClipboardList,
  Shield,
  Heart,
  Users,
  Package,
  type LucideIcon,
} from 'lucide-react';

import { PackageCard } from '@/components/packages/PackageCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { supabase } from '@/lib/supabase';
import type { HealthPackage } from '@/types';
import { usePageSEO } from '@/lib/usePageSEO';

interface PackageRow {
  id: string;
  package_name: string;
  description: string | null;
  price: number;
  display_order: number;
  image_path: string | null;
  package_category_id: string | null;
}

interface PackageCategory {
  id: string;
  name: string;
  icon: string;
  image_path: string | null;
  display_order: number;
  is_active: boolean;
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

type DisplayPackage = HealthPackage & {
  packageCategoryId: string | null;
};

// Icon names are stored in Supabase.
// This registry renders the matching Lucide icon.
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Baby,
  Ribbon,
  Droplet,
  Thermometer,
  ShieldCheck,
  Stethoscope,
  HeartPulse,
  Activity,
  Microscope,
  Dna,
  Brain,
  Bone,
  Scan,
  ClipboardList,
  Shield,
  Heart,
  Users,
  Package,
};

function CategoryIcon({
  name,
  size = 24,
}: {
  name: string;
  size?: number;
}) {
  const Icon = CATEGORY_ICONS[name] ?? Package;

  return <Icon size={size} />;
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

export function PackagesPage() {
  usePageSEO({
    title: 'Health Checkup Packages in Hyderabad | Q Labs Diagnostics',
    description:
      'Explore health checkup packages in Hyderabad from Q Labs Diagnostics. Compare package details, included tests and prices, and book convenient home sample collection.',
    path: '/packages',
  });

  const [packages, setPackages] = useState<DisplayPackage[]>([]);
  const [categories, setCategories] = useState<PackageCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter packages according to the selected category.
  const filteredPackages = useMemo(() => {
    if (selectedCategory === 'all') {
      return packages;
    }

    return packages.filter(
      (pkg) => pkg.packageCategoryId === selectedCategory,
    );
  }, [packages, selectedCategory]);

  useEffect(() => {
    let cancelled = false;

    async function loadPackages() {
      setIsLoading(true);
      setError(null);

      try {
        // 1. Fetch active categories and active packages together.
        const [categoryResult, packageResult] = await Promise.all([
         supabase
  .from('package_categories')
  .select('id, name, icon, image_path, display_order, is_active')
  .eq('is_active', true)
  .order('display_order', { ascending: true }),

          supabase
            .from('test_packages')
            .select(
              'id, package_name, description, price, display_order, image_path, package_category_id',
            )
            .eq('is_active', true)
            .order('display_order', { ascending: true }),
        ]);

        if (categoryResult.error) throw categoryResult.error;
        if (packageResult.error) throw packageResult.error;

        if (cancelled) return;

        const categoryRows = (categoryResult.data ??
          []) as PackageCategory[];

        const packageRows = (packageResult.data ?? []) as PackageRow[];

        setCategories(categoryRows);

        // 2. Handle the case where there are no active packages.
        if (packageRows.length === 0) {
          setPackages([]);
          return;
        }

        const packageIds = packageRows.map((pkg) => pkg.id);

        // 3. Fetch package contents.
        const { data: itemData, error: itemError } = await supabase
          .from('package_items')
          .select('package_id, test_id, display_name, display_order')
          .in('package_id', packageIds)
          .order('display_order', { ascending: true });

        if (itemError) throw itemError;

        if (cancelled) return;

        const packageItems = (itemData ?? []) as PackageItemRow[];

        // 4. Fetch linked individual test information.
        const testIds = [
          ...new Set(
            packageItems
              .map((item) => item.test_id)
              .filter((id): id is string => Boolean(id)),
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

        // 5. Create a lookup for linked tests.
        const testsById = new Map(
          testRows.map((test) => [test.id, test]),
        );

        // 6. Group package contents by package ID.
        const itemsByPackage = new Map<string, string[]>();

        for (const item of packageItems) {
          let displayName: string;

          if (item.test_id) {
            const linkedTest = testsById.get(item.test_id);
            displayName = linkedTest?.name || item.display_name;
          } else {
            displayName = item.display_name;
          }

          const existingItems =
            itemsByPackage.get(item.package_id) ?? [];

          existingItems.push(displayName);
          itemsByPackage.set(item.package_id, existingItems);
        }

        // 7. Convert database records into frontend packages.
        const mappedPackages: DisplayPackage[] = packageRows.map((pkg) => {
          const highlights = itemsByPackage.get(pkg.id) ?? [];

          return {
            id: pkg.id,
            title: pkg.package_name,
            description:
              pkg.description ?? 'A curated group of diagnostic tests.',
            testCount: highlights.length,
            price: Number(pkg.price),
            highlights,
            imagePath: getPackageImageUrl(pkg.image_path),
            packageCategoryId: pkg.package_category_id,
          };
        });

        if (cancelled) return;

        setPackages(mappedPackages);
      } catch (err) {
        console.error('Supabase packages loading error:', err);

        if (!cancelled) {
          setError(
            'We could not load health packages. Please try again shortly.',
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadPackages();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main>
      <section className="mx-auto max-w-[1240px] px-5 py-16 lg:px-8">

        {isLoading ? (
          <div
            className="py-20 text-center text-sm text-muted"
            role="status"
          >
            Loading health packages...
          </div>
        ) : error ? (
          <div
            className="card py-16 text-center text-sm text-danger"
            role="alert"
          >
            {error}
          </div>
        ) : (
          <>
            {/* Category selection */}
            <div className="mb-10">
              <div className="mb-5 text-center">
                <h2 className="text-2xl font-bold text-ink">
                  Browse Health Packages
                </h2>

                <p className="mt-2 text-sm text-muted">
                  Choose a category to explore our diagnostic packages.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-3">

                {/* All Packages */}
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  aria-pressed={selectedCategory === 'all'}
className={`flex min-w-[145px] flex-col items-center gap-3 rounded-xl border px-5 py-5 text-center transition ${                    selectedCategory === 'all'
                      ? 'border-brand-green-500 bg-brand-green-50 text-brand-green-600 shadow-sm'
                      : 'border-line bg-white text-ink hover:border-brand-green-500 hover:bg-brand-green-50'
                  }`}
                >
                  <LayoutGrid size={27} />

                  <span className="text-sm font-semibold">
                    All Packages
                  </span>

                  <span className="text-xs text-muted">
                    {packages.length} packages
                  </span>
                </button>

                {/* Categories loaded dynamically from Supabase */}
                {categories.map((category) => {
                  const categoryPackageCount = packages.filter(
                    (pkg) => pkg.packageCategoryId === category.id,
                  ).length;

                  const isSelected =
                    selectedCategory === category.id;

                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() =>
                        setSelectedCategory(category.id)
                      }
                      aria-pressed={isSelected}
className={`flex min-w-[145px] flex-col items-center gap-3 rounded-xl border px-5 py-5 text-center transition ${                        isSelected
                          ? 'border-brand-green-500 bg-brand-green-50 text-brand-green-600 shadow-sm'
                          : 'border-line bg-white text-ink hover:border-brand-green-500 hover:bg-brand-green-50'
                      }`}
                    >
 
 <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#EAF7F4]">
  {category.image_path ? (
    <img
      src={getPackageImageUrl(category.image_path) ?? ''}
      alt={category.name}
      className="h-full w-full object-contain p-1"
      loading="lazy"
    />
  ) : (
    <CategoryIcon
      name={category.icon}
      size={36}
    />
  )}
</div>


                      <span className="text-sm font-semibold">
                        {category.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filtered package heading */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-ink">
                {selectedCategory === 'all'
                  ? 'All Health Packages'
                  : categories.find(
                      (category) => category.id === selectedCategory,
                    )?.name ?? 'Health Packages'}
              </h2>

              <span className="text-sm text-muted">
                {filteredPackages.length}{' '}
                {filteredPackages.length === 1
                  ? 'package'
                  : 'packages'}{' '}
                available
              </span>
            </div>

            {/* Filtered package cards */}
            {filteredPackages.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filteredPackages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
            ) : (
              <div className="card py-16 text-center">
                <p className="font-bold text-ink">
                  {selectedCategory === 'all'
                    ? 'No health packages available'
                    : 'No packages in this category yet'}
                </p>

                <p className="mt-2 text-sm text-muted">
                  {selectedCategory === 'all'
                    ? 'Please check back soon for our diagnostic packages.'
                    : 'Please explore another category or check back soon.'}
                </p>

                {selectedCategory !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    className="mt-5 rounded-lg bg-brand-green-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    View All Packages
                  </button>
                )}
              </div>
            )}
          </>
        )}

        {/* Service benefits */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-2xl border border-line bg-white px-6 py-5 text-sm font-semibold text-ink">
          {[
            'Sample collection at home',
            'Reports in 24 to 48 hours',
            'Doctor-reviewed reference ranges',
          ].map((item) => (
            <span key={item} className="flex items-center gap-2">
              <Check size={16} className="text-brand-green-500" />
              {item}
            </span>
          ))}
        </div>
      </section>
    </main>
  );
}
