
import { Outlet } from 'react-router-dom';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import {
  FileText,
  ArrowUpRight,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { SITE_CONTACT } from '@/data/mock-data';

export function PublicLayout() {
  const phoneNumber = SITE_CONTACT.phones[0];
  const whatsappNumber = phoneNumber.replace(/\D/g, '');

  const buttonStyle =
    'flex h-12 w-52 shrink-0 items-center gap-3 rounded-full px-4 text-sm font-semibold text-white shadow-xl transition hover:-translate-y-1';

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <div className="flex-1">
        <Outlet />
      </div>

      <SiteFooter />

      {/* Partner Support - Top Right */}
      
{/* Raise Complaint - Top Right */}

{/* Raise Complaint - Top Right */}
<a
  href="https://raiseticket.qlabsdiagnostics.com"
  target="_blank"
  rel="noopener noreferrer"
  aria-label="Raise a complaint - Doctor or Client Support"
  className="fixed right-4 top-24 z-50 flex min-h-[64px] w-[250px] max-w-[calc(100vw-32px)] items-center gap-3 rounded-2xl bg-brand-teal-600 px-5 py-3 text-white shadow-xl transition hover:-translate-y-1 hover:bg-brand-teal-700 sm:right-8"
>
  <FileText size={22} className="shrink-0" />

  <span className="min-w-0 flex-1 text-left">
    <span className="block whitespace-nowrap text-sm font-bold">
      Raise a Complaint
    </span>
    <span className="mt-1 block whitespace-nowrap text-[11px] text-white/85">
      Doctor / Client Support
    </span>
  </span>

  <ArrowUpRight size={17} className="shrink-0" />
</a>



      {/* WhatsApp and Call - Bottom Right */}
      <div className="fixed bottom-5 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-8 sm:right-8">

        {/* WhatsApp */}
        <a
          href={`https://wa.me/${whatsappNumber}?text=Hello%20Q%20Labs%20Diagnostics`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Q Labs on WhatsApp"
          className={`${buttonStyle} bg-[#25D366] hover:bg-[#1DA851]`}
        >
          <MessageCircle size={20} className="shrink-0" />
          <span className="flex-1 text-left">WhatsApp Us</span>
        </a>

        {/* Call Now */}
        <a
          href={`tel:${phoneNumber}`}
          aria-label="Call Q Labs Diagnostics"
          className={`${buttonStyle} bg-brand-blue-700 hover:bg-brand-blue-800`}
        >
          <Phone size={20} className="shrink-0" />
          <span className="flex-1 text-left">Call Now</span>
        </a>

      </div>
    </div>
  );
}
