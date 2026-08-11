import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, X, Share2, Mail, Phone, MessageCircle } from 'lucide-react';
import { MagnavoltLogo } from '../components/common/MagnavoltLogo';
import { ScrollToTop } from '../components/common/ScrollToTop';
import { PageTransition } from '../components/common/PageTransition';
import { CompanyProvider } from '../context/CompanyContext';
import { useCompany } from '../hooks/useCompany';

function PublicLayoutContent() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { displayPhone, telPhone, whatsAppUrl, companyInfo } = useCompany();

  const publicNavs = [
    { label: 'Home', path: '/' },
    { label: 'Services', path: '/services' },
    { label: 'Spare Parts', path: '/parts' },
    { label: 'Refurbished', path: '/refurbished-machines' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans text-slate-800 antialiased selection:bg-amber-500 selection:text-white animate-soft-boot">
      <ScrollToTop />
      {/* Corporate Public Header */}
      <header className="bg-[#0B1528] text-white sticky top-0 z-50 border-b border-slate-800/80 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3 focus:outline-none focus:ring-2 focus:ring-[#E09C47] focus:ring-offset-2 focus:ring-offset-[#0B1528] rounded">
            <MagnavoltLogo variant="primary" height={36} />
          </Link>
          
          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-6">
            {publicNavs.map((nav) => {
              const isActive = location.pathname === nav.path;
              return (
                <Link
                  key={nav.path}
                  to={nav.path}
                  className={`text-xs font-bold tracking-wider uppercase transition-colors relative py-2 focus:outline-none focus:ring-1 focus:ring-[#E09C47] rounded px-1 ${
                    isActive ? 'text-[#E09C47]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {nav.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E09C47] rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Desktop CTAs: [CALL NOW] & [WHATSAPP] & [REQUEST SERVICE] */}
          <div className="hidden lg:flex items-center space-x-2.5">
            {telPhone && displayPhone && (
              <a
                href={`tel:${telPhone}`}
                aria-label={`Call MAGNAVOLT Technical Services directly at ${displayPhone}`}
                className="inline-flex items-center justify-center border border-slate-700 hover:border-[#E09C47] bg-slate-900/80 hover:bg-slate-800 text-slate-200 hover:text-white px-3 py-2 rounded-md text-xs font-extrabold uppercase tracking-wider transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-[#0B1528]"
              >
                <Phone className="w-3.5 h-3.5 mr-1.5 text-[#E09C47]" />
                <span>CALL NOW</span>
              </a>
            )}

            {whatsAppUrl && (
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with MAGNAVOLT Technical Support on WhatsApp"
                className="inline-flex items-center justify-center bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white px-3 py-2 rounded-md text-xs font-extrabold uppercase tracking-wider shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-[#0B1528]"
              >
                <MessageCircle className="w-3.5 h-3.5 mr-1.5 text-white" />
                <span>WHATSAPP</span>
              </a>
            )}

            <Link
              to="/request-service"
              className="inline-flex items-center justify-center bg-[#E09C47] hover:bg-amber-500 active:scale-[0.98] text-slate-950 px-4 py-2 rounded-md text-xs font-extrabold uppercase tracking-widest shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-[#0B1528]"
            >
              REQUEST SERVICE
            </Link>

            <Link
              to="/login"
              className="text-xs text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 px-2.5 py-1.5 rounded-md transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              Staff
            </Link>
          </div>

          {/* Mobile Header Buttons */}
          <div className="flex lg:hidden items-center space-x-1.5">
            {telPhone && displayPhone && (
              <a
                href={`tel:${telPhone}`}
                aria-label={`Call MAGNAVOLT at ${displayPhone}`}
                className="inline-flex items-center border border-slate-700 bg-slate-900 text-slate-200 px-2 py-1.5 rounded-md text-[11px] font-extrabold uppercase tracking-wider active:scale-95"
              >
                <Phone className="w-3 h-3 mr-1 text-[#E09C47]" />
                <span>Call</span>
              </a>
            )}

            {whatsAppUrl && (
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp MAGNAVOLT"
                className="inline-flex items-center bg-emerald-600 text-white px-2 py-1.5 rounded-md text-[11px] font-extrabold uppercase tracking-wider active:scale-95"
              >
                <MessageCircle className="w-3 h-3 mr-1" />
                <span>WA</span>
              </a>
            )}

            <Link
              to="/request-service"
              className="bg-[#E09C47] hover:bg-amber-500 text-slate-950 px-2.5 py-1.5 rounded-md text-[11px] font-extrabold uppercase tracking-wider shadow-xs transition-colors"
            >
              Request
            </Link>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Off-Canvas Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0B1528] border-b border-slate-800 px-4 pt-2 pb-6 space-y-3 animate-in slide-in-from-top duration-200">
            {publicNavs.map((nav) => (
              <Link
                key={nav.path}
                to={nav.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-sm font-bold uppercase tracking-wider ${
                  location.pathname === nav.path
                    ? 'bg-slate-800 text-[#E09C47]'
                    : 'text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                {nav.label}
              </Link>
            ))}

            <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
              {telPhone && displayPhone && (
                <a
                  href={`tel:${telPhone}`}
                  aria-label={`Call MAGNAVOLT directly at ${displayPhone}`}
                  className="w-full text-center border-2 border-slate-700 bg-slate-900 text-slate-100 py-2.5 rounded-md font-extrabold text-xs uppercase tracking-widest flex items-center justify-center space-x-2"
                >
                  <Phone className="w-4 h-4 text-[#E09C47]" />
                  <span>CALL NOW ({displayPhone})</span>
                </a>
              )}

              {whatsAppUrl && (
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat on WhatsApp"
                  className="w-full text-center bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-md font-extrabold text-xs uppercase tracking-widest flex items-center justify-center space-x-2"
                >
                  <MessageCircle className="w-4 h-4 text-white" />
                  <span>CHAT ON WHATSAPP</span>
                </a>
              )}

              <Link
                to="/request-service"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center bg-[#E09C47] hover:bg-amber-500 text-slate-950 py-2.5 rounded-md font-extrabold text-xs uppercase tracking-widest shadow-sm transition-colors"
              >
                REQUEST SERVICE
              </Link>

              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center border border-slate-700 text-slate-300 py-2 rounded-md text-xs hover:border-slate-500 transition-colors"
              >
                Staff Portal Sign In
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Public Route Content */}
      <main className="flex-1">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>

      {/* Corporate Footer */}
      <footer className="bg-[#0A1424] text-slate-400 py-14 border-t border-slate-800/80 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Column 1: Brand Wordmark */}
          <div className="space-y-4">
            <MagnavoltLogo variant="primary" height={32} />
            <p className="text-xs leading-relaxed text-slate-400">
              MAGNAVOLT Technical Services L.L.C - S.P.C. Providing high-precision engineering reliability to the hospitality, commercial, and industrial sectors of the UAE.
            </p>
            <div className="flex items-center space-x-3 text-slate-400">
              {telPhone && displayPhone && (
                <a
                  href={`tel:${telPhone}`}
                  aria-label={`Call MAGNAVOLT (${displayPhone})`}
                  className="p-2 rounded bg-slate-800/80 hover:bg-slate-700 hover:text-[#E09C47] transition-colors focus:outline-none focus:ring-1 focus:ring-[#E09C47]"
                >
                  <Phone className="w-4 h-4" />
                </a>
              )}
              {whatsAppUrl && (
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp MAGNAVOLT"
                  className="p-2 rounded bg-slate-800/80 hover:bg-slate-700 hover:text-emerald-400 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-400"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              )}
              <button aria-label="Share page" className="p-2 rounded bg-slate-800/80 hover:bg-slate-700 hover:text-white transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400">
                <Share2 className="w-4 h-4" />
              </button>
              <a href={`mailto:${companyInfo?.contactEmail || 'info@magnavolt.ae'}`} aria-label="Email support" className="p-2 rounded bg-slate-800/80 hover:bg-slate-700 hover:text-white transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400">
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Services */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-300 mb-4 font-mono">SERVICES</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/services" className="hover:text-white transition-colors">Laundry Equipment Repair</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Ironer & Finishing Overhauls</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Preventive Maintenance SLAs</Link></li>
              <li><Link to="/refurbished-machines" className="text-[#E09C47] font-bold hover:text-white transition-colors">Refurbished Machines (Coming Soon)</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Emergency Field Dispatch</Link></li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-300 mb-4 font-mono">COMPANY</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Engineering Team</Link></li>
              <li><Link to="/request-service" className="hover:text-white transition-colors">Request Service Inspection</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Staff Admin Portal</Link></li>
            </ul>
          </div>

          {/* Column 4: HQ Location Container */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-300 mb-2 font-mono">HQ LOCATION</h4>
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-lg space-y-2 text-xs text-slate-300">
              <p className="font-bold text-white">{companyInfo?.address || 'Riyadh Street, Oud Metha, Dubai - UAE'}</p>
              <p className="text-slate-400 text-[11px]">Operations & Technical Services Center</p>
              {displayPhone && (
                <div className="space-y-1 pt-1 text-xs font-mono">
                  <p className="text-[#E09C47] font-bold">
                    Phone: <a href={`tel:${telPhone}`} className="hover:underline">{displayPhone}</a>
                  </p>
                  {whatsAppUrl && (
                    <p className="text-emerald-400 font-bold">
                      WhatsApp: <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">Chat Online</a>
                    </p>
                  )}
                </div>
              )}
              <div className="w-full h-14 bg-slate-800/80 rounded border border-slate-700/60 flex items-center justify-center text-[10px] text-slate-500 font-mono">
                [DUBAI OPERATIONS MAP LOCATION]
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div>
            © 2026 MAGNAVOLT Technical Services L.L.C - S.P.C. All Rights Reserved.
          </div>
          <div className="flex space-x-6 text-[11px]">
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">HSE Protocols</span>
          </div>
        </div>

        {/* Persistent Compact Floating Contact Widget (Bottom-Right) */}
        <div className="fixed bottom-6 right-6 z-40 flex flex-col space-y-2.5 items-end">
          {whatsAppUrl && (
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              title="Chat with MAGNAVOLT Technical Support on WhatsApp"
              className="bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/50 px-3.5 py-2.5 rounded-full shadow-2xl transition-all transform hover:scale-105 flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              <MessageCircle className="w-4 h-4 text-white" />
              <span className="hidden sm:inline text-xs font-extrabold font-mono tracking-wider uppercase pr-1">
                WHATSAPP
              </span>
            </a>
          )}

          {telPhone && displayPhone && (
            <a
              href={`tel:${telPhone}`}
              aria-label={`Call MAGNAVOLT Technical Services (${displayPhone})`}
              title={`Call MAGNAVOLT Technical Services (${displayPhone})`}
              className="bg-[#0B1528] hover:bg-slate-800 text-white border-2 border-[#E09C47] px-3.5 py-2.5 rounded-full shadow-2xl transition-all transform hover:scale-105 flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <Phone className="w-4 h-4 text-[#E09C47]" />
              <span className="hidden sm:inline text-xs font-extrabold font-mono tracking-wider text-white uppercase pr-1">
                CALL NOW
              </span>
            </a>
          )}
        </div>
      </footer>
    </div>
  );
}

export function PublicLayout() {
  return (
    <CompanyProvider>
      <PublicLayoutContent />
    </CompanyProvider>
  );
}
