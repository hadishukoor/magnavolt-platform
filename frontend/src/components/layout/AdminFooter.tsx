export function AdminFooter() {
  return (
    <footer className="bg-white border-t border-slate-200 py-3 px-4 sm:px-6 text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-2">
      <span className="font-medium text-slate-600">
        © 2026 MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C (UAE). All rights reserved.
      </span>
      <div className="flex items-center space-x-2">
        <span className="font-mono text-[11px] bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-slate-600">
          Backend: v1.0-backend-complete
        </span>
        <span className="font-mono text-[11px] bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-amber-800 font-medium">
          Frontend Shell: v1.3-admin-layout
        </span>
      </div>
    </footer>
  );
}
