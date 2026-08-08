import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { MagnavoltLogo } from '../../components/common/MagnavoltLogo';
import { ShieldAlert, AlertOctagon, ServerCrash } from 'lucide-react';

export function NotFound404() {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="mb-6 p-3 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-xl">
        <MagnavoltLogo variant="primary" isStacked height={56} />
      </div>
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-800">
        <ShieldAlert className="h-10 w-10 text-amber-500" />
      </div>
      <h1 className="text-6xl font-black text-white">404</h1>
      <h2 className="text-xl font-semibold mt-2 text-slate-300">Page Not Found</h2>
      <p className="text-sm text-slate-400 max-w-md mt-2">
        The page or resource you are looking for does not exist or has been moved.
      </p>
      <div className="mt-6">
        <Link to="/">
          <Button className="bg-magnavolt-accent hover:bg-amber-600">Return to Homepage</Button>
        </Link>
      </div>
    </div>
  );
}

export function Forbidden403() {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-800">
        <AlertOctagon className="h-10 w-10 text-red-500" />
      </div>
      <h1 className="text-6xl font-black text-white">403</h1>
      <h2 className="text-xl font-semibold mt-2 text-slate-300">Access Forbidden</h2>
      <p className="text-sm text-slate-400 max-w-md mt-2">
        You do not have the required permissions to access this administrative resource.
      </p>
      <div className="mt-6">
        <Link to="/admin/dashboard">
          <Button className="bg-magnavolt-accent hover:bg-amber-600">Return to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}

export function ServerError500() {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-800">
        <ServerCrash className="h-10 w-10 text-red-500" />
      </div>
      <h1 className="text-6xl font-black text-white">500</h1>
      <h2 className="text-xl font-semibold mt-2 text-slate-300">Internal Server Error</h2>
      <p className="text-sm text-slate-400 max-w-md mt-2">
        An unexpected backend error occurred. Please try again or contact system support.
      </p>
      <div className="mt-6">
        <Button onClick={() => window.location.reload()} className="bg-magnavolt-accent hover:bg-amber-600">
          Reload Application
        </Button>
      </div>
    </div>
  );
}
