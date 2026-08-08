import { Outlet, Link, useLocation } from 'react-router-dom';
import { Phone, Wrench } from 'lucide-react';
import { MagnavoltLogo } from '../components/common/MagnavoltLogo';

export function PublicLayout() {
  const location = useLocation();

  const publicNavs = [
    { label: 'Home', path: '/' },
    { label: 'About Us', path: '/about' },
    { label: 'Services', path: '/services' },
    { label: 'Request Service', path: '/request-service' },
    { label: 'Contact Us', path: '/contact' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Corporate Public Header */}
      <header className="bg-magnavolt-navy text-white shadow-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3">
            <MagnavoltLogo variant="primary" height={38} />
          </Link>
          
          <div className="hidden md:flex items-center space-x-8">
            {publicNavs.map((nav) => (
              <Link
                key={nav.path}
                to={nav.path}
                className={`text-sm font-semibold transition-colors ${
                  location.pathname === nav.path
                    ? 'text-magnavolt-accent border-b-2 border-magnavolt-accent pb-1'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                {nav.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            <Link
              to="/request-service"
              className="hidden lg:flex items-center space-x-2 bg-magnavolt-accent hover:bg-amber-600 text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow transition-colors"
            >
              <Wrench className="h-4 w-4" />
              <span>Request Service</span>
            </Link>

            <a
              href="tel:+97148889900"
              className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
            >
              <Phone className="h-4 w-4 text-magnavolt-accent" />
              <span>+971 4 888 9900</span>
            </a>

            <Link
              to="/login"
              className="text-xs text-slate-300 hover:text-white border border-slate-600 hover:border-slate-500 px-3 py-2 rounded-lg transition-colors"
            >
              Staff Portal
            </Link>
          </div>
        </div>
      </header>

      {/* Main Public Outlet */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Corporate Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="mb-4">
              <MagnavoltLogo variant="primary" height={32} />
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Specialist commercial laundry equipment maintenance, technical diagnostics, technician repairs, and OEM spare parts support across the United Arab Emirates.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Legal & Corporate Entity</h4>
            <p className="text-xs text-slate-400 mb-1">MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C</p>
            <p className="text-xs text-slate-400 mb-1">TRN Tax Number: 100293847500003</p>
            <p className="text-xs text-slate-400 mb-1">Trade License: CN-1092834</p>
            <p className="text-xs text-slate-400">Dubai Operations & Service Center, UAE</p>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Corporate Navigation</h4>
            <div className="flex flex-col space-y-2 text-xs">
              <Link to="/" className="hover:text-white transition-colors">Home Page</Link>
              <Link to="/about" className="hover:text-white transition-colors">About Us</Link>
              <Link to="/services" className="hover:text-white transition-colors">Specialist Engineering Services</Link>
              <Link to="/request-service" className="hover:text-white transition-colors">Request Service Inspection</Link>
              <Link to="/contact" className="hover:text-white transition-colors">Contact Corporate Office</Link>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-slate-800 text-center text-xs text-slate-500">
          © 2026 MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
