import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Cog, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';

export const PublicHome: React.FC = () => {
  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO BANNER SECTION (Figma Design with Commercial Laundry Machinery Background) */}
      <section className="bg-[#0B1528] text-white relative overflow-hidden border-b border-slate-800">
        {/* Commercial Industrial Facility Overlay Background */}
        <div 
          className="absolute inset-0 z-0 opacity-25 bg-cover bg-center" 
          style={{ backgroundImage: "url('/images/website/home/magnavolt-home-hero.png')" }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1528] via-[#0B1528]/95 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-28 relative z-10 space-y-8">
          <div className="inline-block bg-[#E09C47] text-slate-950 font-extrabold text-[11px] uppercase tracking-widest px-3.5 py-1.5 rounded-sm">
            TECHNICAL SERVICES & MAINTENANCE
          </div>

          <div className="max-w-4xl space-y-4">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight uppercase leading-tight font-display text-white">
              COMMERCIAL LAUNDRY & INDUSTRIAL EQUIPMENT TECHNICAL SUPPORT
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl font-normal leading-relaxed">
              MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C delivers certified field technician repairs, scheduled preventive maintenance contracts, and spare parts support across the UAE.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <Link
              to="/request-service"
              className="bg-[#E09C47] hover:bg-amber-600 text-slate-950 px-7 py-4 rounded font-extrabold text-xs uppercase tracking-widest shadow-lg transition-all transform hover:-translate-y-0.5"
            >
              REQUEST SERVICE INSPECTION
            </Link>

            <Link
              to="/services"
              className="border-2 border-slate-400 hover:border-white text-white hover:bg-slate-800/50 px-7 py-4 rounded font-extrabold text-xs uppercase tracking-widest transition-all"
            >
              OUR CAPABILITIES
            </Link>
          </div>
        </div>
      </section>

      {/* 2. CORE CAPABILITIES SECTION (Figma 3-Card Layout with Top Gold Borders) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-slate-900 font-display">
            CORE CAPABILITIES
          </h2>
          <div className="w-16 h-1 bg-[#E09C47] mx-auto rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Commercial Laundry Machinery */}
          <div className="bg-white rounded-lg border border-slate-200 border-t-4 border-t-[#E09C47] shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col justify-between">
            <div className="h-44 bg-slate-900 relative overflow-hidden">
              <img
                src="/images/website/home/magnavolt-home-laundry.png"
                alt="Commercial Laundry Equipment Repair"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 space-y-4">
              <div className="p-2.5 w-fit rounded bg-slate-50 text-slate-900 border border-slate-200">
                <Wrench className="w-5 h-5 text-[#E09C47]" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 uppercase tracking-tight font-display">
                LAUNDRY EQUIPMENT REPAIR
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Field technician diagnostic repairs for commercial washer-extractors, tumble dryers, and flatwork ironer finishing machinery. Minimizing downtime for laundry operators.
              </p>
            </div>
            <div className="p-6 pt-0 border-t border-slate-100">
              <Link to="/services" className="inline-flex items-center text-xs font-bold text-slate-900 hover:text-[#E09C47] uppercase tracking-wider group">
                VIEW SERVICE DETAILS <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Card 2: Kitchen Technical Services */}
          <div className="bg-white rounded-lg border border-slate-200 border-t-4 border-t-[#E09C47] shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col justify-between">
            <div className="h-44 bg-slate-900 relative overflow-hidden">
              <img
                src="/images/website/home/magnavolt-home-kitchen.png"
                alt="Kitchen Technical Services"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 space-y-4">
              <div className="p-2.5 w-fit rounded bg-slate-50 text-slate-900 border border-slate-200">
                <Cog className="w-5 h-5 text-[#E09C47]" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 uppercase tracking-tight font-display">
                KITCHEN TECHNICAL SERVICES
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Scheduled technical maintenance and diagnostics for commercial dishwashers, industrial ovens, refrigeration units, and commercial kitchen machinery.
              </p>
            </div>
            <div className="p-6 pt-0 border-t border-slate-100">
              <Link to="/services" className="inline-flex items-center text-xs font-bold text-slate-900 hover:text-[#E09C47] uppercase tracking-wider group">
                EXPLORE TECHNICAL SERVICES <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Card 3: Spare Parts */}
          <div className="bg-white rounded-lg border border-slate-200 border-t-4 border-t-[#E09C47] shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col justify-between">
            <div className="h-44 bg-slate-900 relative overflow-hidden">
              <img
                src="/images/website/home/magnavolt-home-parts.png"
                alt="OEM Spare Parts Support"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 space-y-4">
              <div className="p-2.5 w-fit rounded bg-slate-50 text-slate-900 border border-slate-200">
                <ShieldCheck className="w-5 h-5 text-[#E09C47]" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 uppercase tracking-tight font-display">
                SPARE PARTS SUPPLY
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Replacement commercial spare parts including door seals, solenoid valves, heating elements, Nomex felt padding, and VFD drive boards.
              </p>
            </div>
            <div className="p-6 pt-0 border-t border-slate-100">
              <Link to="/parts" className="inline-flex items-center text-xs font-bold text-slate-900 hover:text-[#E09C47] uppercase tracking-wider group">
                BROWSE PARTS CATALOG <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Card 4: Refurbished Machines — Coming Soon */}
          <div className="bg-[#0B1528] rounded-lg border-2 border-[#E09C47] shadow-md hover:shadow-lg transition-shadow overflow-hidden flex flex-col justify-between text-white">
            <div className="h-44 bg-slate-950 relative overflow-hidden">
              <img
                src="/images/website/services/magnavolt-services-ironer.png"
                alt="Refurbished Commercial Machinery Program"
                className="w-full h-full object-cover opacity-85"
              />
              <span className="absolute top-3 right-3 bg-[#E09C47] text-slate-950 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded">
                COMING SOON
              </span>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-2.5 w-fit rounded bg-slate-800 text-[#E09C47] border border-slate-700">
                <Cog className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-white uppercase tracking-tight font-display">
                REFURBISHED MACHINES
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Future availability of pre-owned commercial laundry machinery and industrial equipment. Details will be announced upon program release.
              </p>
            </div>
            <div className="p-6 pt-0 border-t border-slate-800">
              <Link to="/refurbished-machines" className="inline-flex items-center text-xs font-bold text-[#E09C47] hover:text-white uppercase tracking-wider group">
                LEARN MORE <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. COMMERCIAL OPERATIONAL STANDARDS */}
      <section className="bg-slate-100/60 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-xl sm:text-2xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
              COMMERCIAL OPERATIONAL STANDARDS
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              MAGNAVOLT TECHNICAL SERVICES provides structured service dispatch and certified technical maintenance for hotel laundries, commercial linen plants, and facility managers across the UAE.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded border border-slate-300 text-center font-extrabold text-slate-800 text-xs uppercase shadow-xs">
              SAFETY COMPLIANT
            </div>
            <div className="bg-white p-6 rounded border border-slate-300 text-center font-extrabold text-slate-800 text-xs uppercase shadow-xs">
              OEM PARTS
            </div>
            <div className="bg-white p-6 rounded border border-slate-300 text-center font-extrabold text-slate-800 text-xs uppercase shadow-xs">
              ON-SITE DISPATCH
            </div>
            <div className="bg-white p-6 rounded border border-slate-300 text-center font-extrabold text-slate-800 text-xs uppercase shadow-xs">
              UAE REGISTRATION
            </div>
          </div>
        </div>
      </section>

      {/* 4. MACHINERY SHOWCASE GRID (High Quality Male Technician & Equipment Photo) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Feature Photo: Male Technician Inspecting Machinery */}
          <div className="lg:col-span-6 bg-slate-900 rounded-xl overflow-hidden relative min-h-[380px] shadow-md border border-slate-800 flex flex-col justify-end group">
            <img
              src="/images/website/home/magnavolt-home-audit.png"
              alt="MAGNAVOLT Male Technician inspecting industrial equipment"
              className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
            
            <div className="relative z-10 p-8 space-y-3 bg-slate-900/90 backdrop-blur-xs border-t border-slate-800">
              <h3 className="text-lg font-extrabold uppercase text-white font-display tracking-tight">
                PREVENTIVE MAINTENANCE AUDITS
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-md">
                Extend equipment lifespan and reduce operational risk with our scheduled technical audits.
              </p>
              <Link
                to="/request-service"
                className="inline-flex items-center text-xs font-extrabold text-[#E09C47] uppercase tracking-widest pt-1"
              >
                BOOK INSPECTION &rarr;
              </Link>
            </div>
          </div>

          {/* Right Metrics & Global Banner Column */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 flex-1">
              {/* Dark Navy Metric Card */}
              <div className="bg-[#0B1528] text-white p-8 rounded-xl border border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
                <span className="text-4xl font-extrabold text-[#E09C47] font-display">24/7</span>
                <div className="space-y-1">
                  <h4 className="text-sm font-extrabold uppercase font-display tracking-wider">ON-CALL DISPATCH</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Rapid deployment for critical equipment failures across Dubai and Abu Dhabi.
                  </p>
                </div>
              </div>

              {/* Light White Metric Card */}
              <div className="bg-white text-slate-900 p-8 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
                <span className="text-4xl font-extrabold text-slate-900 font-display">SLA</span>
                <div className="space-y-1">
                  <h4 className="text-sm font-extrabold uppercase font-display tracking-wider">MAINTENANCE CONTRACTS</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Structured maintenance agreements for commercial laundry facilities.
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Solid Gold Banner */}
            <div className="bg-[#E09C47] text-slate-950 p-8 rounded-xl shadow-md flex items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-base font-extrabold uppercase font-display tracking-tight">
                  CERTIFIED FIELD TECHNICIANS
                </h4>
                <p className="text-xs font-medium text-slate-900">
                  Technical Maintenance & OEM Spare Parts Support for Commercial Operators.
                </p>
              </div>
              <div className="p-3 bg-slate-950 text-[#E09C47] rounded-full shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
