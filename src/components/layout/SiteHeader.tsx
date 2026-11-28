import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Menu,
  Phone,
  Search,
  X,
  UserRound,
} from 'lucide-react';

import { useBooking } from '@/context/booking-context';
import { SITE_CONTACT } from '@/data/mock-data';
import { toTelHref } from '@/lib/phone';

const NAV_ITEMS = [
  { label: 'Tests', to: '/tests' },
  { label: 'Packages', to: '/packages' },
  { label: 'About', to: '/about' },
  { label: 'Locations', to: '/locations' },
  { label: 'Contact', to: '/contact' },
];

const CLIENT_LOGIN_URL = 'https://lims8.zebricon.com/';

export function SiteHeader() {
  const { openBooking } = useBooking();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (value: string) => {
  setSearchTerm(value);

  if (value.trim()) {
    openBooking(undefined, value);
    setSearchTerm('');
  }
};

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-6 px-5 py-3 lg:px-8">

        {/* LOGO */}
        <Link
          to="/"
          className="flex shrink-0 items-center"
          aria-label="Q Labs Diagnostics home"
        >
          <img
            src="/logo.webp"
            alt="Q Labs Diagnostics"
            className="h-11 w-auto object-contain"
          />
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav
          aria-label="Main"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-full px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-brand-teal-50 text-brand-teal-600'
                    : 'text-muted hover:text-brand-blue-700'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* DESKTOP ACTIONS */}
        <div className="hidden items-center gap-3 lg:flex">
           {/* HEADER SEARCH */}
          <div className="relative w-[250px]">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              type="search"
              value={searchTerm}
              onChange={(event) =>
                handleSearch(event.target.value)
              }
              placeholder="Search tests..."
              aria-label="Search tests and packages"
              className="w-full rounded-full border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm text-ink shadow-sm outline-none transition placeholder:text-gray-500 hover:border-brand-teal-500 focus:border-brand-teal-500 focus:ring-2 focus:ring-brand-teal-100"
            />
          </div>

          {/* PHONE */}
          <a
            href={toTelHref(SITE_CONTACT.phones[0])}
            className="hidden items-center gap-2 text-sm font-semibold text-ink transition hover:text-brand-teal-600 xl:flex"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-teal-50 text-brand-teal-500">
              <Phone size={15} />
            </span>

            {SITE_CONTACT.phones[0]}
          </a>

          {/* CLIENT LOGIN */}
          <a
            href={CLIENT_LOGIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-brand-blue-700 px-4 py-3 text-sm font-semibold text-brand-blue-700 transition hover:bg-brand-blue-700 hover:text-white"
          >
            <UserRound size={16} />
            Client Login
          </a>

         
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          onClick={() =>
            setIsMenuOpen((open) => !open)
          }
          className="rounded-xl p-2 text-brand-blue-700 hover:bg-brand-blue-50 lg:hidden"
          aria-label={
            isMenuOpen ? 'Close menu' : 'Open menu'
          }
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? (
            <X size={22} />
          ) : (
            <Menu size={22} />
          )}
        </button>
      </div>

      {/* MOBILE MENU */}
      {isMenuOpen && (
        <div className="border-t border-line bg-white px-5 pb-6 pt-3 lg:hidden">

          <nav
            aria-label="Mobile"
            className="flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-3 text-sm font-semibold ${
                    isActive
                      ? 'bg-brand-teal-50 text-brand-teal-600'
                      : 'text-ink hover:bg-canvas'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {/* MOBILE CLIENT LOGIN */}
            <a
              href={CLIENT_LOGIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsMenuOpen(false)}
              className="mt-2 flex items-center gap-2 rounded-xl border border-brand-blue-700 px-4 py-3 text-sm font-semibold text-brand-blue-700"
            >
              <UserRound size={17} />
              Client Login
            </a>
          </nav>

          {/* MOBILE SEARCH */}
          <div className="relative mt-4">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              type="search"
              value={searchTerm}
              onChange={(event) =>
                handleSearch(event.target.value)
              }
              placeholder="Search tests..."
              aria-label="Search tests and packages"
              className="w-full rounded-full border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm text-ink outline-none focus:border-brand-teal-500 focus:ring-2 focus:ring-brand-teal-100"
            />
          </div>

          <button
            onClick={() => {
              setIsMenuOpen(false);
              openBooking();
            }}
            className="btn-primary mt-4 w-full"
          >
            Book a test
          </button>
        </div>
      )}
    </header>
  );
}