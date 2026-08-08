import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Phone, CheckCircle2, ShieldCheck, Cog, Building } from 'lucide-react';

export const PublicHome: React.FC = () => {
  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="bg-magnavolt-navy text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-magnavolt-accent text-xs font-bold uppercase tracking-wider">
              <span>UAE Industrial & Commercial Technical Services</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight text-white">
              Engineering Reliability for Commercial Laundry Machinery
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C delivers certified on-site technician repairs, scheduled preventive maintenance contracts, and technical support for heavy-duty commercial washers, tumble dryers, and flatwork ironers.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link
                to="/request-service"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-magnavolt-accent hover:bg-amber-600 text-white font-bold text-sm shadow-lg transition-all"
              >
                <Wrench className="w-5 h-5 mr-2" />
                REQUEST SERVICE
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-slate-700 shadow-md transition-all"
              >
                <Phone className="w-5 h-5 mr-2 text-magnavolt-accent" />
                CONTACT MAGNAVOLT
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-800/80 p-8 rounded-2xl border border-slate-700/80 shadow-2xl space-y-6">
            <h3 className="text-lg font-bold text-white uppercase tracking-wider border-b border-slate-700 pb-3">
              Technical Dispatch Capabilities
            </h3>
            
            <ul className="space-y-4 text-sm text-slate-300">
              <li className="flex items-start">
                <CheckCircle2 className="w-5 h-5 text-magnavolt-accent shrink-0 mr-3 mt-0.5" />
                <span><strong>Washer-Extractor Servicing:</strong> High-spin 28kg+ commercial washers, drum seal replacements, inverter VFD diagnostics.</span>
              </li>
              <li className="flex items-start">
                <CheckCircle2 className="w-5 h-5 text-magnavolt-accent shrink-0 mr-3 mt-0.5" />
                <span><strong>Flatwork Ironer Maintenance:</strong> Roller padding felt wrap, steam fittings, thermostat heating element overhauls.</span>
              </li>
              <li className="flex items-start">
                <CheckCircle2 className="w-5 h-5 text-magnavolt-accent shrink-0 mr-3 mt-0.5" />
                <span><strong>Preventive Maintenance:</strong> Scheduled monthly SLA inspection contracts for hotel laundries and commercial facilities.</span>
              </li>
            </ul>

            <div className="pt-2">
              <Link
                to="/services"
                className="text-xs font-bold text-magnavolt-accent hover:underline flex items-center"
              >
                Explore Specialist Services &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Overview Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-bold text-magnavolt-accent uppercase tracking-wider">Corporate Standards</span>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Why Corporate Operators Choose MAGNAVOLT</h2>
          <p className="text-sm text-slate-600">Structured service dispatch, skilled field technicians, and clear commercial execution across the UAE.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="p-3 w-fit rounded-xl bg-slate-900 text-magnavolt-accent">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Certified Field Engineers</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Technicians specialized in commercial laundry machinery brands, diagnosing electrical control boards, drive motors, and pneumatic valves.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="p-3 w-fit rounded-xl bg-slate-900 text-magnavolt-accent">
              <Cog className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Genuine OEM Components</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              We source and install genuine spare parts matching manufacturer specifications to ensure maximum equipment uptime.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="p-3 w-fit rounded-xl bg-slate-900 text-magnavolt-accent">
              <Building className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Commercial Facility SLAs</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Dedicated maintenance SLA contracts designed for commercial linen plants, hotel laundry operations, and healthcare facilities.
            </p>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-10 md:p-14 text-center space-y-6 border border-slate-800 shadow-xl">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Need On-Site Technician Support?</h2>
          <p className="text-slate-300 max-w-2xl mx-auto text-sm sm:text-base">
            Submit a service request with your site location and machinery symptoms. Our engineering team will review your requirement and dispatch a technician.
          </p>
          <div className="pt-2">
            <Link
              to="/request-service"
              className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-magnavolt-accent hover:bg-amber-600 text-white font-bold text-sm shadow-lg transition-all"
            >
              <Wrench className="w-5 h-5 mr-2" />
              REQUEST SERVICE INSPECTION
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
