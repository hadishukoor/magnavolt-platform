import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, ShieldCheck, Wrench } from 'lucide-react';

export const PublicAbout: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      {/* Page Title Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-bold text-magnavolt-accent uppercase tracking-wider">Corporate Identity</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">About MAGNAVOLT TECHNICAL SERVICES</h1>
        <p className="text-sm sm:text-base text-slate-600">Specialist Commercial & Industrial Machinery Technical Services in the United Arab Emirates</p>
      </div>

      {/* Corporate Profile Card */}
      <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-5">
          <h2 className="text-2xl font-bold text-slate-900">Engineering Precision & Technical Competence</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C is a UAE-registered commercial technical services company providing specialized maintenance, diagnostic repairs, and engineering support for commercial laundry equipment, steam systems, and industrial machinery.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            We partner with major hotel operations, commercial linen plants, and facility management companies to maintain machinery reliability, minimize operational downtime, and ensure compliance with technical safety standards.
          </p>

          <div className="pt-4 flex flex-wrap gap-4">
            <Link
              to="/request-service"
              className="inline-flex items-center px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider transition-all"
            >
              <Wrench className="w-4 h-4 mr-2 text-magnavolt-accent" />
              Request Service Inspection
            </Link>
          </div>
        </div>

        <div className="lg:col-span-4 bg-slate-900 text-white p-8 rounded-2xl space-y-4 border border-slate-800">
          <div className="flex items-center space-x-3">
            <Building2 className="w-6 h-6 text-magnavolt-accent" />
            <h3 className="text-base font-bold">Legal Corporate Entity</h3>
          </div>
          <div className="space-y-2 text-xs text-slate-300">
            <p><strong>Legal Name:</strong> MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C</p>
            <p><strong>DED License:</strong> CN-1092834</p>
            <p><strong>FTA TRN Tax No:</strong> 100293847500003</p>
            <p><strong>Emirate:</strong> Dubai, United Arab Emirates</p>
            <p><strong>Coverage:</strong> Dubai & Abu Dhabi Operations</p>
          </div>
        </div>
      </div>

      {/* Engineering Competency Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <ShieldCheck className="w-6 h-6 text-magnavolt-accent" />
          <h3 className="text-base font-bold text-slate-900">Preventive Maintenance Contracts</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Scheduled monthly and quarterly SLAs to audit bearings, water inlet valves, heating coils, and electronic controllers before failures occur.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <ShieldCheck className="w-6 h-6 text-magnavolt-accent" />
          <h3 className="text-base font-bold text-slate-900">On-Site Emergency Dispatch</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Field technical dispatch across Dubai and Abu Dhabi commercial facilities for urgent machinery breakdown diagnostics.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <ShieldCheck className="w-6 h-6 text-magnavolt-accent" />
          <h3 className="text-base font-bold text-slate-900">Genuine Spare Parts Integration</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Professional replacement of door seals, drain valves, drive belts,Nomex felt padding, and digital thermostat modules.
          </p>
        </div>
      </div>
    </div>
  );
};
