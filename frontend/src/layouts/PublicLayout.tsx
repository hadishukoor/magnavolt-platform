import { Outlet, Link, useLocation } from 'react-router-dom';
import { Phone, ShieldCheck } from 'lucide-react';

export function PublicLayout() {
  const location = useLocation();

  const publicNavs = [
    { label: 'Home', path: '/' },
    { label: 'Spare Parts Catalog', path: '/parts' },
    { label: 'Track Service Request', path: '/track' },
    { label: 'Book Service Inspection', path: '/book' },
    { label: 'Contact Us', path: '/contact' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Corporate Public Header */}
      <header className="bg-magnavolt-navy text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3">
            <ShieldCheck className="h-8 w-8 text-magnavolt-accent" />
            <div>
              <span className="text-2xl font-black tracking-tight text-white block leading-none">MAGNAVOLT</span>
              <span className="text-[10px] tracking-widest text-slate-300 uppercase block mt-1">
                Technical Services L.L.C - S.P.C
              </span>
            </div>
          </Link>
          <div className="hidden md:flex items-center space-x-6">
            {publicNavs.map((nav) => (
              <Link
                key={nav.path}
                to={nav.path}
                className={`text-sm font-medium transition-colors ${
                  location.pathname === nav.path
                    ? 'text-magnavolt-accent font-semibold border-b-2 border-magnavolt-accent pb-1'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                {nav.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center space-x-3">
            <a
              href="tel:+97148889900"
              className="flex items-center space-x-2 bg-magnavolt-accent hover:bg-amber-600 text-white text-xs font-bold px-3 py-2 rounded-md transition-colors"
            >
              <Phone className="h-4 w-4" />
              <span>+971 4 888 9900</span>
            </a>
            <Link
              to="/login"
              className="text-xs text-slate-300 hover:text-white border border-slate-600 px-3 py-2 rounded-md transition-colors"
            >
              Staff Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Main Public Outlet */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Corporate Footer */}
      <footer className="bg-slate-900 text-slate-400 py-10 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-white font-bold text-lg mb-2">MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C</h3>
            <p className="text-xs leading-relaxed text-slate-400">
              Commercial & Industrial Laundry Equipment Services in UAE. Specialist technician repairs, preventive
              maintenance, and OEM spare parts supply.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-2">Legal & Registration</h4>
            <p className="text-xs text-slate-400 mb-1">TRN: 100293847500003</p>
            <p className="text-xs text-slate-400 mb-1">Trade License: CN-1092834</p>
            <p className="text-xs text-slate-400">Dubai & Abu Dhabi Branches, United Arab Emirates</p>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-2">Quick Navigation</h4>
            <div className="flex flex-col space-y-1 text-xs">
              <Link to="/parts" className="hover:text-white">
                Commercial Spare Parts Catalog
              </Link>
              <Link to="/track" className="hover:text-white">
                Service Request Ticket Progress Tracker
              </Link>
              <Link to="/book" className="hover:text-white">
                Book On-Site Machinery Inspection
              </Link>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-slate-800 text-center text-xs text-slate-500">
          © 2026 MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
