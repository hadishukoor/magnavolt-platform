import { Outlet, Link } from 'react-router-dom';
import { ShieldCheck, Phone, ArrowLeft } from 'lucide-react';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex flex-col font-sans text-slate-100 selection:bg-magnavolt-accent selection:text-slate-900">
      {/* Corporate Top Header */}
      <header className="w-full border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between z-20">
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-magnavolt-navy border border-slate-700/80 shadow-md group-hover:border-magnavolt-accent transition-colors">
            <ShieldCheck className="h-6 w-6 text-magnavolt-accent" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-black tracking-wider text-white group-hover:text-magnavolt-accent transition-colors">
              MAGNAVOLT
            </span>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest leading-none">
              TECHNICAL SERVICES L.L.C - S.P.C
            </span>
          </div>
        </Link>

        <div className="flex items-center space-x-4">
          <a
            href="tel:+97140000000"
            className="hidden sm:flex items-center space-x-2 text-xs font-semibold text-slate-300 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 px-3 py-1.5 rounded-full transition-colors"
          >
            <Phone className="h-3.5 w-3.5 text-magnavolt-accent" />
            <span>+971 4 000 0000</span>
          </a>
          <Link
            to="/"
            className="flex items-center space-x-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Back to Website</span>
          </Link>
        </div>
      </header>

      {/* Main Auth Card Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8 z-10">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>

      {/* Simplified Corporate Footer */}
      <footer className="w-full border-t border-slate-800/60 bg-slate-950/80 py-4 px-4 text-center text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center max-w-6xl mx-auto gap-2 z-20">
        <p>© 2026 MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE). All rights reserved.</p>
        <div className="flex items-center space-x-4 text-[11px] text-slate-400">
          <span>TRN: 100492817200003</span>
          <span>•</span>
          <span>Dubai, United Arab Emirates</span>
        </div>
      </footer>
    </div>
  );
}
