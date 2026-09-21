import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, X, Share2, Mail, Phone, MessageCircle } from 'lucide-react';
import { MagnavoltLogo } from '../components/common/MagnavoltLogo';
import { ScrollToTop } from '../components/common/ScrollToTop';
import { PageTransition } from '../components/common/PageTransition';
import { CompanyProvider } from '../context/CompanyContext';
import { useCompany } from '../hooks/useCompany';
import {
  initGoogleAnalytics,
  enableGoogleAnalytics,
  disableGoogleAnalytics,
  getPublicPageTitle,
} from '../lib/analytics';

function PublicLayoutContent() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { displayPhone, telPhone, whatsAppUrl, companyInfo } = useCompany();

  // One-time GA4 lifecycle: initialize on mount, disable only on unmount
  useEffect(() => {
    initGoogleAnalytics();
    enableGoogleAnalytics();

    return () => {
      disableGoogleAnalytics();
    };
  }, []);

  // Page-title synchronization across public route transitions
  useEffect(() => {
    const title = getPublicPageTitle(location.pathname);
    if (title) {
      document.title = title;
    }
  }, [location.pathname]);

  const publicNavs = [
    { label: 'Home', path: '/' },
    { label: 'Services', path: '/services' },
    { label: 'Spare Parts', path: '/parts' },
    { label: 'Refurbished', path: '/refurbished-machines' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  // Lock page scrolling when mobile navigation drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans text-slate-800 antialiased selection:bg-amber-500 selection:text-white animate-soft-boot">
      <ScrollToTop />
      {/* Corporate Public Header */}
      <header className="bg-[#0B1528] text-white sticky top-0 z-40 border-b border-slate-800/80 shadow-md">
        <div className="max-w-7xl xl:max-w-[1400px] 2xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 h-20 lg:h-[84px] xl:h-[96px] flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3 focus:outline-none focus:ring-2 focus:ring-[#E09C47] focus:ring-offset-2 focus:ring-offset-[#0B1528] rounded">
            <MagnavoltLogo variant="reverse" height={36} className="!h-9 lg:!h-10 xl:!h-[48px] 2xl:!h-[52px] w-auto shrink-0" />
          </Link>
          
          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-4 lg:space-x-5 xl:space-x-7 2xl:space-x-8">
            {publicNavs.map((nav) => {
              const isActive = location.pathname === nav.path;
              return (
                <Link
                  key={nav.path}
                  to={nav.path}
                  className={`text-xs lg:text-[12px] xl:text-[13.5px] 2xl:text-sm font-bold tracking-wider uppercase transition-colors relative py-2 outline-none focus:outline-none focus-visible:outline-none whitespace-nowrap ${
                    isActive ? 'text-[#E09C47]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {nav.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 xl:h-[3px] bg-[#E09C47] rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Desktop CTAs: [CALL NOW] & [REQUEST SERVICE] */}
          <div className="hidden lg:flex items-center space-x-2.5 xl:space-x-3.5 shrink-0">
            {telPhone && displayPhone && (
              <a
                href={`tel:${telPhone}`}
                aria-label={`Call MAGNAVOLT Technical Services directly at ${displayPhone}`}
                className="inline-flex items-center justify-center border border-slate-700 hover:border-[#E09C47] bg-slate-900/80 hover:bg-slate-800 text-slate-200 hover:text-white px-3 py-2 xl:px-4 xl:py-2.5 2xl:px-5 2xl:py-3 rounded-md text-xs xl:text-[13px] font-extrabold uppercase tracking-wider transition-all duration-200 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-[#0B1528]"
              >
                <Phone className="w-3.5 h-3.5 xl:w-4 xl:h-4 mr-1.5 xl:mr-2 text-[#E09C47]" />
                <span>CALL NOW</span>
              </a>
            )}

            <Link
              to="/request-service"
              className="inline-flex items-center justify-center bg-[#E09C47] hover:bg-[#CD832A] active:scale-[0.98] text-white px-3.5 py-2 xl:px-5 xl:py-2.5 2xl:px-6 2xl:py-3 rounded-md text-xs xl:text-[13px] font-extrabold uppercase tracking-widest shadow-sm transition-all whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#E09C47] focus:ring-offset-2 focus:ring-offset-[#0B1528]"
            >
              REQUEST SERVICE
            </Link>
          </div>

          {/* Uncongested Mobile Header Controls: [CALL] + [HAMBURGER] */}
          <div className="flex lg:hidden items-center space-x-2.5">
            {telPhone && displayPhone && (
              <a
                href={`tel:${telPhone}`}
                aria-label={`Call MAGNAVOLT at ${displayPhone}`}
                className="inline-flex items-center border border-slate-700 bg-slate-900 text-slate-200 px-3 py-2 rounded-md text-xs font-extrabold uppercase tracking-wider active:scale-95 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 mr-1.5 text-[#E09C47]" />
                <span className="hidden sm:inline">CALL</span>
                <span className="sm:hidden">CALL</span>
              </a>
            )}

            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2.5 rounded-md text-slate-200 hover:text-white bg-slate-900 border border-slate-700 hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-[#E09C47] min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Professional Mobile Off-Canvas Drawer Overlay & Backdrop */}
      {mobileMenuOpen && (
        <div className="lg:hidden no-print">
          {/* Dark Backdrop Overlay */}
          <div 
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 transition-opacity animate-in fade-in duration-200"
            aria-hidden="true"
          />

          {/* Slide-In Navigation Drawer */}
          <aside className="fixed inset-y-0 right-0 w-full max-w-sm bg-[#0B1528] text-white shadow-2xl z-50 flex flex-col justify-between border-l border-slate-800 animate-in slide-in-from-right duration-250 h-[100dvh] overflow-hidden">
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-800 shrink-0">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center">
                <MagnavoltLogo variant="reverse" height={32} />
              </Link>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-[#E09C47] min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Scrollable Navigation Body */}
            <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-[#E09C47] uppercase tracking-widest block mb-2 px-3">
                  NAVIGATION //
                </span>
                {publicNavs.map((nav) => {
                  const isActive = location.pathname === nav.path;
                  return (
                    <Link
                      key={nav.path}
                      to={nav.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-lg text-sm font-extrabold uppercase tracking-wider transition-colors ${
                        isActive
                          ? 'bg-slate-800/80 text-[#E09C47]'
                          : 'text-slate-200 hover:bg-slate-800/50 hover:text-white'
                      }`}
                    >
                      <span>{nav.label}</span>
                      {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#E09C47]" />}
                    </Link>
                  );
                })}
              </div>

              {/* Full-Width Action CTAs Container */}
              <div className="pt-6 border-t border-slate-800/80 space-y-3">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block mb-2 px-1">
                  DIRECT CONTACT & SERVICES //
                </span>

                {telPhone && displayPhone && (
                  <a
                    href={`tel:${telPhone}`}
                    aria-label={`Call MAGNAVOLT directly at ${displayPhone}`}
                    className="w-full border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-100 py-3 px-4 rounded-lg font-extrabold text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition-colors min-h-[44px]"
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
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 px-4 rounded-lg font-extrabold text-xs uppercase tracking-widest flex items-center justify-center space-x-2 shadow-sm transition-colors min-h-[44px]"
                  >
                    <MessageCircle className="w-4 h-4 text-white" />
                    <span>CHAT ON WHATSAPP</span>
                  </a>
                )}

                <Link
                  to="/request-service"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full bg-[#E09C47] hover:bg-[#CD832A] text-white py-3 px-4 rounded-lg font-extrabold text-xs uppercase tracking-widest flex items-center justify-center space-x-2 shadow-sm transition-colors min-h-[44px]"
                >
                  <span>REQUEST SERVICE</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Public Route Content */}
      <main className="flex-1 bg-[#F8FAFC]">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>

      {/* Static Print-Only Contact Section (Appears during browser printing) */}
      <div className="hidden print:block bg-[#0B1528] text-white p-6 border-y-2 border-[#E09C47] my-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold text-[#E09C47] uppercase tracking-widest block">
              DIRECT CONTACT & TECHNICAL DISPATCH //
            </span>
            <h3 className="text-sm font-extrabold uppercase font-display text-white">
              MAGNAVOLT Technical Services L.L.C - S.P.C
            </h3>
            <p className="text-xs text-slate-300">
              Commercial Laundry & Industrial Machinery Services — Dubai, UAE
            </p>
          </div>
          <div className="text-xs font-mono space-y-1.5 text-slate-200 shrink-0 border-l border-slate-700 pl-4">
            {displayPhone && (
              <p className="font-bold">
                <span className="text-[#E09C47]">CALL NOW:</span> {displayPhone}
              </p>
            )}
            {whatsAppUrl && (
              <p className="font-bold">
                <span className="text-emerald-400">WHATSAPP:</span> {displayPhone}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Corporate Footer */}
      <footer className="bg-[#0A1424] text-slate-400 py-14 border-t border-slate-800/80 relative">
        <div className="max-w-7xl xl:max-w-[1400px] 2xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Column 1: Brand Wordmark */}
          <div className="space-y-4">
            <MagnavoltLogo variant="reverse" height={32} />
            <p className="text-xs leading-relaxed text-slate-400">
              MAGNAVOLT Technical Services L.L.C - S.P.C. Providing high-precision technical reliability to the hospitality, commercial, and industrial sectors of the UAE.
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
              <a href={`mailto:${companyInfo?.contactEmail || 'admin@magnavoltuae.com'}`} aria-label="Email support" className="p-2 rounded bg-slate-800/80 hover:bg-slate-700 hover:text-white transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400">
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
              <li><Link to="/services" className="hover:text-white transition-colors">Preventive Maintenance Contracts</Link></li>
              <li><Link to="/refurbished-machines" className="text-[#E09C47] font-bold hover:text-white transition-colors">Refurbished Machines (Coming Soon)</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Emergency Field Dispatch</Link></li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-300 mb-4 font-mono">COMPANY</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Technical Team</Link></li>
              <li><Link to="/request-service" className="hover:text-white transition-colors">Request Service Inspection</Link></li>
            </ul>
          </div>

          {/* Column 4: HQ Location Container */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-300 mb-2 font-mono">HQ LOCATION</h4>
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-lg space-y-2 text-xs text-slate-300">
              <p className="font-bold text-white">{companyInfo?.address || 'Musaffah 32, Abu Dhabi, United Arab Emirates'}</p>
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
                [UAE OPERATIONS MAP LOCATION]
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="max-w-7xl xl:max-w-[1400px] 2xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div>
            © 2026 MAGNAVOLT Technical Services L.L.C - S.P.C. All Rights Reserved.
          </div>
          <div className="flex space-x-6 text-[11px]">
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">HSE Protocols</span>
          </div>
        </div>

        {/* Persistent Floating Contact Actions (Bottom-Right: WHATSAPP + CALL NOW) - Hidden when mobile drawer is open */}
        {!mobileMenuOpen && (
          <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 flex flex-col space-y-2.5 sm:space-y-3 items-end">
            {whatsAppUrl && (
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with MAGNAVOLT Technical Support on WhatsApp"
                title="Chat with MAGNAVOLT Technical Support on WhatsApp"
                className="bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/50 px-4 py-3 rounded-full shadow-2xl transition-all transform hover:scale-105 flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-emerald-400"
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
                className="bg-[#0B1528] hover:bg-slate-800 text-white border-2 border-[#E09C47] px-4 py-3 rounded-full shadow-2xl transition-all transform hover:scale-105 flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <Phone className="w-4 h-4 text-[#E09C47]" />
                <span className="hidden sm:inline text-xs font-extrabold font-mono tracking-wider text-white uppercase pr-1">
                  CALL NOW
                </span>
              </a>
            )}
          </div>
        )}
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
