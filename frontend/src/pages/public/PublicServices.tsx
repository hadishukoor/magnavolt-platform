import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Wrench, Cog, ShieldCheck, Cpu } from 'lucide-react';

export const PublicServices: React.FC = () => {
  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO CATALOG HEADER */}
      <section className="bg-white py-16 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="inline-block bg-[#0B1528] text-white font-extrabold text-[11px] uppercase tracking-widest px-3 py-1 rounded-sm">
            SERVICE CATALOG
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 uppercase tracking-tight font-display">
            Specialized Technical Services
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
            Magnavolt delivers high-precision technical solutions for commercial laundry equipment and industrial machinery. Our specialized technicians ensure your equipment operates at peak efficiency through scheduled maintenance and expert repair.
          </p>
        </div>
      </section>

      {/* 2. FEATURED SERVICE 01 (Commercial Laundry Equipment Servicing) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl border border-slate-300 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* Left Specs Column */}
          <div className="lg:col-span-6 p-8 sm:p-12 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-3xl font-extrabold text-[#E09C47] font-display">01</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold uppercase text-slate-900 font-display tracking-tight leading-tight">
                Commercial Laundry Equipment Repair & Maintenance
              </h2>
              
              <ul className="space-y-3 pt-2 text-xs sm:text-sm text-slate-700">
                <li className="flex items-start space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-[#E09C47] shrink-0 mt-0.5" />
                  <span>High-capacity industrial washers and extractors calibration.</span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-[#E09C47] shrink-0 mt-0.5" />
                  <span>Professional dryer heating element and ventilation servicing.</span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-[#E09C47] shrink-0 mt-0.5" />
                  <span>Flatwork finishers and ironers mechanical overhaul.</span>
                </li>
              </ul>
            </div>

            <div className="pt-4">
              <Link
                to="/request-service"
                className="inline-block border-2 border-slate-900 hover:bg-slate-900 hover:text-white text-slate-900 px-6 py-3 rounded font-extrabold text-xs uppercase tracking-widest transition-colors"
              >
                REQUEST SERVICE INSPECTION
              </Link>
            </div>
          </div>

          {/* Right Image Container Column (Commercial Laundry Washers Facility) */}
          <div className="lg:col-span-6 bg-slate-900 relative min-h-[340px]">
            <img
              src="/images/website/services/magnavolt-services-laundry.png"
              alt="Commercial laundry machinery installation"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 3. SERVICES GRID ROW 02 & 03 (Flatwork Ironers & Preventive Maintenance) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Card 02: Ironer & Drive Components */}
          <div className="bg-white rounded-xl border border-slate-300 shadow-sm overflow-hidden flex flex-col justify-between">
            <div className="h-56 bg-slate-900 relative overflow-hidden">
              <img
                src="/images/website/services/magnavolt-services-ironer.png"
                alt="Flatwork Ironer Mechanical Drive & Belt Assembly"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-8 space-y-4">
              <span className="text-2xl font-extrabold text-[#E09C47] font-display">02</span>
              <h3 className="text-xl font-extrabold uppercase text-slate-900 font-display">
                Flatwork Ironer Overhauls & Roll Padding
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Nomex padding felt replacement, steam trap repair kits, heating element replacements, and drive belt adjustment for industrial flatwork ironers.
              </p>

              <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 text-[11px] text-slate-500">
                <div>
                  <strong className="block text-slate-900 font-bold uppercase">ROLL PADDING</strong>
                  Nomex Felt Wrap
                </div>
                <div>
                  <strong className="block text-slate-900 font-bold uppercase">STEAM SYSTEM</strong>
                  Trap & Valve Overhaul
                </div>
              </div>
            </div>
          </div>

          {/* Card 03: Preventive Maintenance Inspection */}
          <div className="bg-white rounded-xl border border-slate-300 shadow-sm overflow-hidden flex flex-col justify-between">
            <div className="h-56 bg-slate-900 relative overflow-hidden">
              <img
                src="/images/website/services/magnavolt-services-sla.png"
                alt="Male Technician performing preventive maintenance audit"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-8 space-y-4">
              <span className="text-2xl font-extrabold text-[#E09C47] font-display">03</span>
              <h3 className="text-xl font-extrabold uppercase text-slate-900 font-display">
                Preventive Maintenance SLAs
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Scheduled technical inspections designed to identify wear before failure. Our programs minimize operational downtime for commercial facility operators.
              </p>

              <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 text-[11px] text-slate-500">
                <div>
                  <strong className="block text-slate-900 font-bold uppercase">SCHEDULED AUDITS</strong>
                  Monthly & Quarterly
                </div>
                <div>
                  <strong className="block text-slate-900 font-bold uppercase">SLA CONTRACTS</strong>
                  Hotel & Commercial Facilities
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. THE ENGINEERING WORKFLOW (Figma 4-Step Dark Navy Section) */}
      <section className="bg-[#0B1528] text-white py-16 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold uppercase font-display tracking-tight">
              The Engineering Workflow
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Our systematic approach to technical services ensures every repair meets commercial safety standards.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Step 1 */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3 pb-2 border-b-2 border-[#E09C47]">
                <span className="text-xl font-extrabold text-[#E09C47] font-display">01</span>
                <Wrench className="w-5 h-5 text-slate-300" />
              </div>
              <h3 className="text-sm font-extrabold uppercase font-display text-white">Diagnostics</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                In-depth technical analysis of control boards, drive motors, and pneumatic circuits.
              </p>
            </div>

            {/* Step 2 */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3 pb-2 border-b-2 border-[#E09C47]">
                <span className="text-xl font-extrabold text-[#E09C47] font-display">02</span>
                <Cog className="w-5 h-5 text-slate-300" />
              </div>
              <h3 className="text-sm font-extrabold uppercase font-display text-white">Genuine Parts</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Sourcing of OEM components to guarantee machinery compatibility and long service life.
              </p>
            </div>

            {/* Step 3 */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3 pb-2 border-b-2 border-[#E09C47]">
                <span className="text-xl font-extrabold text-[#E09C47] font-display">03</span>
                <Cpu className="w-5 h-5 text-slate-300" />
              </div>
              <h3 className="text-sm font-extrabold uppercase font-display text-white">Expert Repair</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Mechanical and electrical technician repairs performed on-site at your facility.
              </p>
            </div>

            {/* Step 4 */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3 pb-2 border-b-2 border-[#E09C47]">
                <span className="text-xl font-extrabold text-[#E09C47] font-display">04</span>
                <ShieldCheck className="w-5 h-5 text-slate-300" />
              </div>
              <h3 className="text-sm font-extrabold uppercase font-display text-white">Operational Testing</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Comprehensive cycle testing and verification before returning machinery to daily service.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. DEDICATED REFURBISHED MACHINES — COMING SOON SHOWCASE SECTION */}
      <section id="refurbished-machines" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="bg-[#0B1528] text-white rounded-2xl p-8 sm:p-12 border-2 border-[#E09C47]/50 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden">
          {/* Left Column Content */}
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-block bg-[#E09C47] text-slate-950 font-extrabold text-[11px] uppercase tracking-widest px-3.5 py-1.5 rounded-sm shadow-xs">
              FUTURE EQUIPMENT PROGRAM
            </span>
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-4xl font-extrabold uppercase font-display tracking-tight text-white leading-tight">
                REFURBISHED MACHINES — COMING SOON
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                MAGNAVOLT is preparing a future offering of refurbished commercial equipment. Details and available machines will be announced here when the program launches.
              </p>
            </div>

            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center bg-[#E09C47] hover:bg-amber-600 text-slate-950 px-7 py-3.5 rounded font-extrabold text-xs uppercase tracking-widest transition-all shadow-md text-center"
              >
                ENQUIRE ABOUT FUTURE AVAILABILITY &rarr;
              </Link>
            </div>
          </div>

          {/* Right Column Dedicated Large Machinery Image Container */}
          <div className="lg:col-span-5">
            <div className="w-full aspect-[16/10] bg-slate-900 rounded-xl overflow-hidden border-2 border-slate-700 shadow-inner flex items-center justify-center p-2 relative group">
              <img
                src="/images/website/services/refurbished-machines-showcase.svg"
                alt="MAGNAVOLT Refurbished Commercial Machinery Program"
                className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute bottom-3 right-3 bg-slate-950/80 text-slate-300 text-[10px] font-mono font-bold px-2.5 py-1 rounded backdrop-blur-xs border border-slate-800">
                FUTURE ASSET CONTAINER
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. READY TO OPTIMIZE CTA CARD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl p-10 sm:p-12 text-center space-y-6 border border-slate-300 shadow-md">
          <div className="max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
              Ready to Service Your Machinery?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Submit your service requirements or speak with our technical team to schedule an on-site technician visit.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/request-service"
              className="bg-[#0B1528] hover:bg-slate-800 text-white px-7 py-3.5 rounded font-extrabold text-xs uppercase tracking-widest shadow transition-all"
            >
              REQUEST SERVICE INSPECTION
            </Link>
            <Link
              to="/contact"
              className="border-2 border-slate-900 hover:bg-slate-900 hover:text-white text-slate-900 px-7 py-3.5 rounded font-extrabold text-xs uppercase tracking-widest transition-all"
            >
              CONTACT TECHNICAL TEAM
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
