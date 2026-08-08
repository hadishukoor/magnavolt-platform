import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Wrench, CheckCircle } from 'lucide-react';

export const PublicAbout: React.FC = () => {
  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO BANNER (Figma Layout with Compliant Industrial Facility Photography) */}
      <section className="bg-[#0B1528] text-white py-20 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3 max-w-3xl">
            <span className="text-[#E09C47] text-xs font-extrabold uppercase tracking-widest block">
              ENGINEERED FOR RELIABILITY
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display leading-tight">
              Magnavolt Technical Services L.L.C - S.P.C.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
              MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C is a UAE-registered commercial technical services company providing specialized maintenance, diagnostic repairs, and engineering support for commercial laundry equipment and industrial machinery.
            </p>
          </div>

          {/* Full Width Industrial Facility Hero Image Container (No women) */}
          <div className="w-full aspect-[21/9] bg-slate-900 rounded-xl overflow-hidden relative border border-slate-800 shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1600&q=80"
              alt="MAGNAVOLT Commercial Operations Facility"
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528] via-transparent to-transparent" />
          </div>
        </div>
      </section>

      {/* 2. OUR MISSION SECTION (Figma Two-Column Layout with Male Engineer Photo Container) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
                Our Mission
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                To support commercial laundry operators and facility managers across the UAE through prompt technician dispatch, accurate diagnosis, and certified equipment maintenance.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex items-start space-x-4 p-4 rounded bg-slate-50 border border-slate-200">
                <Wrench className="w-6 h-6 text-[#E09C47] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold uppercase text-slate-900 font-display">Technical Accuracy</h4>
                  <p className="text-xs text-slate-600">Thorough diagnostic analysis of electrical control circuits, drive motors, and mechanical assemblies.</p>
                </div>
              </div>

              <div className="flex items-start space-x-4 p-4 rounded bg-slate-50 border border-slate-200">
                <ShieldCheck className="w-6 h-6 text-[#E09C47] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold uppercase text-slate-900 font-display">Equipment Reliability</h4>
                  <p className="text-xs text-slate-600">Minimizing unplanned machinery downtime for commercial hotel laundries and industrial processing plants.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Male Engineer Working on Control Panel (NO women) */}
          <div className="lg:col-span-6 relative">
            <div className="absolute -top-3 -right-3 w-full h-full border-2 border-[#E09C47] rounded-xl z-0 hidden sm:block" />
            <div className="relative z-10 bg-slate-900 rounded-xl overflow-hidden border border-slate-200 shadow-md aspect-[4/3]">
              <img
                src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80"
                alt="Male Engineer inspecting electrical control panel"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. ENGINEERING LEADERSHIP SECTION (Figma 3-Column Top Row + 3 Division Cards) */}
      <section className="bg-slate-100/60 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
              Technical Field Support
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Our service department consists of experienced field technicians specializing in heavy commercial machinery.
            </p>
          </div>

          {/* Top Row: 3 Blocks */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Block 1: Technical Field Team Card */}
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <Wrench className="w-8 h-8 text-[#E09C47]" />
                <h3 className="text-base font-extrabold uppercase text-slate-900 font-display">Specialized Technicians</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Technicians trained in diagnosing commercial washer VFD inverters, burner assemblies, steam traps, and pneumatic control valves.
                </p>
              </div>
              <div className="inline-block bg-[#0B1528] text-white px-3 py-1.5 rounded text-[10px] font-extrabold uppercase tracking-widest w-fit">
                CERTIFIED FIELD TECHNICIANS
              </div>
            </div>

            {/* Block 2: Male Engineer Image Container (NO women) */}
            <div className="bg-slate-900 rounded-xl overflow-hidden relative border border-slate-200 shadow-xs aspect-[4/3] md:aspect-auto">
              <img
                src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80"
                alt="MAGNAVOLT Field Engineer"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Block 3: Navy Metric Card SLA */}
            <div className="bg-[#0B1528] text-white p-8 rounded-xl border border-slate-800 shadow-xs flex flex-col justify-center items-center text-center space-y-2">
              <span className="text-4xl font-extrabold text-[#E09C47] font-display">SLA</span>
              <span className="text-xs font-extrabold uppercase tracking-widest text-slate-200">MAINTENANCE SUPPORT</span>
            </div>
          </div>

          {/* Bottom Row: 3 Division Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-2">
              <h4 className="text-xs font-extrabold uppercase text-slate-900 font-display">Washer & Dryer Systems</h4>
              <p className="text-xs text-slate-600">Diagnostics and overhauls for commercial washing machines, extractors, and tumble dryers.</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-2">
              <h4 className="text-xs font-extrabold uppercase text-slate-900 font-display">Ironer & Finishing Line</h4>
              <p className="text-xs text-slate-600">Nomex felt wrapping, steam trap maintenance, and drive belt adjustments for flatwork ironers.</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-2">
              <h4 className="text-xs font-extrabold uppercase text-slate-900 font-display">Electrical & Pneumatic Controls</h4>
              <p className="text-xs text-slate-600">Troubleshooting solenoid valves, thermostat sensors, and digital microprocessor controllers.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. LEGAL REGISTRATION & COMPLIANCE SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
              Legal Registration & Compliance
            </h2>
            <p className="text-xs text-slate-600">MAGNAVOLT operates under official commercial registration in the United Arab Emirates.</p>
          </div>

          <div className="flex items-center space-x-3 text-xs font-extrabold">
            <span className="px-3 py-1.5 rounded border border-slate-300 text-slate-800">DED: CN-1092834</span>
            <span className="px-3 py-1.5 rounded border border-[#E09C47] text-[#E09C47]">TRN: 100293847500003</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center space-x-2 text-[#E09C47]">
              <CheckCircle className="w-5 h-5" />
              <h3 className="text-xs font-extrabold uppercase text-slate-900 font-display">Commercial License</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Officially registered Sole Proprietorship Company (S.P.C) authorized for commercial equipment technical installation, repair, and maintenance services.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center space-x-2 text-[#E09C47]">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="text-xs font-extrabold uppercase text-slate-900 font-display">Federal Tax Registration</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Registered with the UAE Federal Tax Authority (FTA) under Tax Registration Number 100293847500003 for commercial operations.
            </p>
          </div>
        </div>
      </section>

      {/* 5. PARTNER BANNER SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0B1528] text-white rounded-2xl p-10 sm:p-12 text-center space-y-6 border border-slate-800 shadow-xl">
          <div className="max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold uppercase font-display tracking-tight">
              Request On-Site Technical Support
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Discuss your machinery service requirements with our technical team today.
            </p>
          </div>
          <div>
            <Link
              to="/request-service"
              className="inline-block bg-[#E09C47] hover:bg-amber-600 text-slate-950 px-8 py-3.5 rounded font-extrabold text-xs uppercase tracking-widest transition-all shadow-md"
            >
              BOOK SERVICE INSPECTION
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
