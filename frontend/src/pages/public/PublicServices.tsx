import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { ScrollReveal } from '../../components/common/ScrollReveal';

export const PublicServices: React.FC = () => {
  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO CATALOG HEADER */}
      <section className="bg-white py-14 border-b border-slate-200">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <div className="inline-block bg-[#0B1528] text-white font-extrabold text-[11px] uppercase tracking-widest px-3 py-1 rounded-xs">
              SERVICE CATALOG
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 uppercase tracking-tight font-display">
              Specialized Technical Services
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed font-normal">
              MAGNAVOLT TECHNICAL SERVICES delivers certified field technician repairs, scheduled preventive maintenance contracts, and spare parts support across the UAE.
            </p>
          </div>
        </ScrollReveal>
      </section>

      {/* 2. ALTERNATING EDITORIAL SERVICE BREAKDOWN */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Service 01: Laundry Repair (IMAGE | CONTENT) */}
        <div className="bg-white rounded-xs border border-slate-200 shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0">
          <ScrollReveal delayMs={0} className="lg:col-span-6 flex">
            <div className="w-full bg-slate-950 relative min-h-[340px] border-b lg:border-b-0 lg:border-r border-slate-200 overflow-hidden group">
              <img
                src="/images/website/services/magnavolt-services-laundry.png"
                alt="Commercial laundry machinery servicing"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
              />
              <span className="absolute top-4 left-4 bg-[#0B1528] text-white text-[10px] font-mono font-bold px-2.5 py-1 rounded-xs border border-slate-700">
                SERVICE // 01
              </span>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={60} className="lg:col-span-6 flex">
            <div className="w-full p-8 sm:p-12 space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="text-xs font-mono font-bold text-[#E09C47] uppercase tracking-widest block">
                  COMMERCIAL LAUNDRY DIVISION
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold uppercase text-slate-900 font-display tracking-tight leading-tight">
                  Laundry Equipment Repair & Maintenance
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Diagnostic troubleshooting and on-site technician repairs for commercial washer-extractors, tumble dryers, and flatwork ironer finishing machinery across hotels and commercial laundries.
                </p>

                <ul className="space-y-3 pt-2 text-xs text-slate-700 font-medium">
                  <li className="flex items-start space-x-3">
                    <CheckCircle2 className="w-4 h-4 text-[#E09C47] shrink-0 mt-0.5" />
                    <span>High-capacity industrial washer-extractor motor and drive calibration.</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <CheckCircle2 className="w-4 h-4 text-[#E09C47] shrink-0 mt-0.5" />
                    <span>Tumble dryer heating element, VFD inverter, and ventilation clearance.</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <CheckCircle2 className="w-4 h-4 text-[#E09C47] shrink-0 mt-0.5" />
                    <span>Flatwork ironer roll padding, steam trap kits, and belt alignment.</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <Link
                  to="/request-service"
                  className="inline-flex items-center bg-[#0B1528] hover:bg-slate-800 text-white px-6 py-3 rounded-xs font-extrabold text-xs uppercase tracking-widest transition-colors shadow-xs"
                >
                  REQUEST INSPECTION <ArrowRight className="w-3.5 h-3.5 ml-2 text-[#E09C47]" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Service 02: Kitchen Services (CONTENT | IMAGE) */}
        <div className="bg-white rounded-xs border border-slate-200 shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0">
          <ScrollReveal delayMs={0} className="lg:col-span-6 flex order-2 lg:order-1">
            <div className="w-full p-8 sm:p-12 space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="text-xs font-mono font-bold text-[#E09C47] uppercase tracking-widest block">
                  COMMERCIAL KITCHEN DIVISION
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold uppercase text-slate-900 font-display tracking-tight leading-tight">
                  Kitchen Equipment Technical Maintenance
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Scheduled diagnostic inspections and emergency repairs for commercial kitchen machinery, industrial dishwashers, combi ovens, and refrigeration units.
                </p>

                <div className="grid grid-cols-2 gap-4 pt-2 text-xs">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xs space-y-1">
                    <span className="font-extrabold text-slate-900 uppercase block font-display">DISHWASHING UNITS</span>
                    <p className="text-[11px] text-slate-600">Conveyor and hood dishwasher pump and heating repair.</p>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xs space-y-1">
                    <span className="font-extrabold text-slate-900 uppercase block font-display">COOKING LINE</span>
                    <p className="text-[11px] text-slate-600">Combi oven thermostat and heating element service.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <Link
                  to="/request-service"
                  className="inline-flex items-center bg-[#0B1528] hover:bg-slate-800 text-white px-6 py-3 rounded-xs font-extrabold text-xs uppercase tracking-widest transition-colors shadow-xs"
                >
                  REQUEST INSPECTION <ArrowRight className="w-3.5 h-3.5 ml-2 text-[#E09C47]" />
                </Link>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={60} className="lg:col-span-6 flex order-1 lg:order-2">
            <div className="w-full bg-slate-950 relative min-h-[340px] border-b lg:border-b-0 lg:border-l border-slate-200 overflow-hidden group">
              <img
                src="/images/website/home/magnavolt-home-kitchen.png"
                alt="Commercial kitchen machinery maintenance"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
              />
              <span className="absolute top-4 left-4 bg-[#0B1528] text-white text-[10px] font-mono font-bold px-2.5 py-1 rounded-xs border border-slate-700">
                SERVICE // 02
              </span>
            </div>
          </ScrollReveal>
        </div>

        {/* Service 03: Preventive SLAs (IMAGE | CONTENT) */}
        <div className="bg-white rounded-xs border border-slate-200 shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0">
          <ScrollReveal delayMs={0} className="lg:col-span-6 flex">
            <div className="w-full bg-slate-950 relative min-h-[340px] border-b lg:border-b-0 lg:border-r border-slate-200 overflow-hidden group">
              <img
                src="/images/website/services/magnavolt-services-ironer.png"
                alt="Flatwork ironer overhaul and padding"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
              />
              <span className="absolute top-4 left-4 bg-[#0B1528] text-white text-[10px] font-mono font-bold px-2.5 py-1 rounded-xs border border-slate-700">
                SERVICE // 03
              </span>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={60} className="lg:col-span-6 flex">
            <div className="w-full p-8 sm:p-12 space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="text-xs font-mono font-bold text-[#E09C47] uppercase tracking-widest block">
                  MAINTENANCE CONTRACTS
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold uppercase text-slate-900 font-display tracking-tight leading-tight">
                  Preventive Maintenance SLAs & Overhauls
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Structured monthly and quarterly maintenance agreements for hotel laundries and commercial linen plants, extending machinery lifespan and minimizing breakdowns.
                </p>

                <div className="grid grid-cols-2 gap-4 pt-2 text-xs">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xs space-y-1">
                    <span className="font-extrabold text-slate-900 uppercase block font-display">NOMEX ROLL PADDING</span>
                    <p className="text-[11px] text-slate-600">High-temp felt padding replacement for chest ironers.</p>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xs space-y-1">
                    <span className="font-extrabold text-slate-900 uppercase block font-display">STEAM SYSTEM OVERHAULS</span>
                    <p className="text-[11px] text-slate-600">Steam trap repair kits and pressure valve testing.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <Link
                  to="/request-service"
                  className="inline-flex items-center bg-[#0B1528] hover:bg-slate-800 text-white px-6 py-3 rounded-xs font-extrabold text-xs uppercase tracking-widest transition-colors shadow-xs"
                >
                  REQUEST SLA QUOTATION <ArrowRight className="w-3.5 h-3.5 ml-2 text-[#E09C47]" />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. STRUCTURED TECHNICAL ENGINEERING WORKFLOW */}
      <ScrollReveal>
        <section className="bg-[#0B1528] text-white py-14 border-y border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-[#E09C47] uppercase tracking-widest">
                SERVICE PROTOCOL
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold uppercase font-display tracking-tight text-white">
                Engineering Execution Workflow
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Step 1 */}
              <div className="bg-[#1E293B]/60 p-6 rounded-xs border border-slate-800 space-y-3">
                <span className="text-xl font-extrabold text-[#E09C47] font-mono block">01 //</span>
                <h3 className="text-sm font-extrabold uppercase font-display text-white">Diagnostics</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  In-depth electrical wiring, VFD inverter, and pneumatic circuit fault diagnosis.
                </p>
              </div>

              {/* Step 2 */}
              <div className="bg-[#1E293B]/60 p-6 rounded-xs border border-slate-800 space-y-3">
                <span className="text-xl font-extrabold text-[#E09C47] font-mono block">02 //</span>
                <h3 className="text-sm font-extrabold uppercase font-display text-white">Parts Identification</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  OEM component verification and immediate allocation through MAGNAVOLT ERP.
                </p>
              </div>

              {/* Step 3 */}
              <div className="bg-[#1E293B]/60 p-6 rounded-xs border border-slate-800 space-y-3">
                <span className="text-xl font-extrabold text-[#E09C47] font-mono block">03 //</span>
                <h3 className="text-sm font-extrabold uppercase font-display text-white">Expert Repair</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  On-site mechanical overhaul and electrical subsystem calibration by field engineers.
                </p>
              </div>

              {/* Step 4 */}
              <div className="bg-[#1E293B]/60 p-6 rounded-xs border border-slate-800 space-y-3">
                <span className="text-xl font-extrabold text-[#E09C47] font-mono block">04 //</span>
                <h3 className="text-sm font-extrabold uppercase font-display text-white">Quality Testing</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Operational load testing, safety interlock checks, and formal service report sign-off.
                </p>
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* 4. REFURBISHED MACHINES TEASER SECTION */}
      <ScrollReveal>
        <section id="refurbished-machines" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
          <div className="bg-[#0B1528] text-white rounded-xs p-8 sm:p-10 border border-slate-800 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 overflow-hidden">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-block bg-[#E09C47] text-slate-950 font-extrabold text-[10px] uppercase tracking-widest px-3 py-1 rounded-xs">
                FUTURE EQUIPMENT PROGRAM
              </span>
              <h2 className="text-xl sm:text-3xl font-extrabold uppercase font-display tracking-tight text-white leading-tight">
                REFURBISHED MACHINES — COMING SOON
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                MAGNAVOLT is preparing a future offering of refurbished commercial equipment. Learn more about our future machinery scope or contact our engineering team regarding availability.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 self-stretch md:self-auto">
              <Link
                to="/refurbished-machines"
                className="inline-flex items-center justify-center bg-[#E09C47] hover:bg-amber-600 text-slate-950 px-6 py-3 rounded-xs font-extrabold text-xs uppercase tracking-widest transition-all shadow-xs text-center"
              >
                VISIT REFURBISHED PROGRAM &rarr;
              </Link>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* 5. READY TO OPTIMIZE CTA CARD */}
      <ScrollReveal>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xs p-8 sm:p-12 text-center space-y-6 border border-slate-200 shadow-xs">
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
                className="bg-[#0B1528] hover:bg-slate-800 text-white px-7 py-3.5 rounded-xs font-extrabold text-xs uppercase tracking-widest shadow-xs transition-all"
              >
                REQUEST SERVICE INSPECTION
              </Link>
              <Link
                to="/contact"
                className="border border-slate-900 hover:bg-slate-900 hover:text-white text-slate-900 px-7 py-3.5 rounded-xs font-extrabold text-xs uppercase tracking-widest transition-all"
              >
                CONTACT TECHNICAL TEAM
              </Link>
            </div>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
};
