import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { IndustrialMarquee } from '../../components/public/IndustrialMarquee';
import { ScrollReveal } from '../../components/common/ScrollReveal';

export const PublicHome: React.FC = () => {
  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO BANNER SECTION */}
      <section className="bg-[#0B1528] text-white relative overflow-hidden border-b border-slate-800 lg:min-h-[calc(100vh-6rem)] xl:min-h-[calc(100vh-100px)] lg:flex lg:flex-col lg:justify-center">
        <div 
          className="absolute inset-0 z-0 opacity-25 bg-cover bg-center lg:bg-[center_right_10%] xl:bg-[center_right_5%]"
          style={{ backgroundImage: "url('/images/website/home/magnavolt-home-hero.png')" }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1528] via-[#0B1528]/95 to-transparent" />
        </div>

        <div className="max-w-7xl xl:max-w-[1400px] 2xl:max-w-[1536px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-32 pb-36 sm:py-28 lg:py-28 xl:py-32 relative z-10 space-y-8 lg:space-y-9 xl:space-y-10">
          {/* Eyebrow / Category Section Label (Non-Interactive Editorial Label) */}
          <div className="inline-flex items-center space-x-2.5 text-xs lg:text-[13px] xl:text-sm font-mono font-bold uppercase tracking-widest text-[#E09C47] border-l-2 xl:border-l-[3px] border-[#E09C47] pl-3 xl:pl-4 py-0.5 lg:py-1">
            <span>TECHNICAL SERVICES & MAINTENANCE</span>
          </div>

          <div className="max-w-4xl xl:max-w-[960px] 2xl:max-w-[1100px] space-y-4 lg:space-y-6">
            <h1 className="text-3xl sm:text-5xl lg:text-[3.75rem] xl:text-[4.75rem] 2xl:text-[5.25rem] font-extrabold tracking-tight uppercase leading-[1.08] lg:leading-[1.08] xl:leading-[1.05] font-display text-white">
              COMMERCIAL LAUNDRY & INDUSTRIAL EQUIPMENT TECHNICAL SUPPORT
            </h1>

            <p className="text-base sm:text-lg lg:text-xl xl:text-[21px] text-slate-300 max-w-2xl lg:max-w-[700px] xl:max-w-[760px] font-normal leading-relaxed lg:leading-relaxed">
              MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C delivers certified field technician repairs, scheduled preventive maintenance contracts, and spare parts support across the UAE.
            </p>
          </div>

          {/* Primary & Secondary Hero CTAs */}
          <div className="flex flex-wrap items-center gap-4 lg:gap-5 xl:gap-6 pt-4 lg:pt-6 xl:pt-8">
            <Link
              to="/request-service"
              className="inline-flex items-center justify-center bg-[#E09C47] hover:bg-[#CD832A] active:scale-[0.98] text-white max-[360px]:px-4 max-[360px]:py-2.5 max-[360px]:text-[10.5px] max-[360px]:tracking-wider px-7 py-3.5 lg:px-8 lg:py-4 xl:px-9 xl:py-4.5 rounded-md font-extrabold text-xs lg:text-[13px] xl:text-sm uppercase tracking-widest shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-[#E09C47] focus:ring-offset-2 focus:ring-offset-[#0B1528]"
            >
              <span>REQUEST SERVICE INSPECTION</span>
              <ArrowRight className="w-4 h-4 lg:w-4.5 lg:h-4.5 xl:w-5 xl:h-5 ml-2 lg:ml-2.5 text-white" />
            </Link>

            <Link
              to="/services"
              className="inline-flex items-center justify-center bg-slate-900/60 hover:bg-slate-800 active:scale-[0.98] text-slate-200 hover:text-white border border-slate-700 hover:border-slate-500 max-[360px]:px-4 max-[360px]:py-2.5 max-[360px]:text-[10.5px] max-[360px]:tracking-wider px-7 py-3.5 lg:px-8 lg:py-4 xl:px-9 xl:py-4.5 rounded-md font-extrabold text-xs lg:text-[13px] xl:text-sm uppercase tracking-widest transition-all focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 focus:ring-offset-[#0B1528]"
            >
              OUR CAPABILITIES
            </Link>
          </div>
        </div>
      </section>

      {/* INFINITE SCROLLING INDUSTRIAL TICKER MARQUEE */}
      <IndustrialMarquee />

      {/* 2. REFINED TRUST & BRAND STRIP */}
      <section className="bg-white border-y border-slate-200 py-6 lg:py-7">
        <div className="max-w-7xl xl:max-w-[1400px] 2xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center justify-center w-full md:w-auto">
            <div className="flex-1 border-t border-slate-200 md:hidden" />
            <span className="px-4 md:px-0 text-[11px] lg:text-xs font-mono font-bold text-slate-400 uppercase tracking-widest shrink-0">
              TECHNICAL EQUIPMENT SUPPORTED
            </span>
            <div className="flex-1 border-t border-slate-200 md:hidden" />
          </div>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-8 lg:gap-x-10 gap-y-2 text-xs lg:text-[13px] font-bold text-slate-600 uppercase tracking-wider font-mono">
            <span>ELECTROLUX</span>
            <span className="text-slate-300">•</span>
            <span>GIRBAU</span>
            <span className="text-slate-300">•</span>
            <span>PRIMUS</span>
            <span className="text-slate-300">•</span>
            <span>LAPAUW</span>
            <span className="text-slate-300">•</span>
            <span>CHICAGO</span>
            <span className="text-slate-300">•</span>
            <span>KANNEGIESSER</span>
          </div>
        </div>
      </section>

      {/* 3. EDITORIAL CORE CAPABILITIES SYSTEM */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-[#E09C47] uppercase tracking-widest">
                CORE DIVISIONS
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-slate-900 font-display">
                Technical Capabilities
              </h2>
            </div>
            <p className="text-xs text-slate-500 max-w-md font-medium">
              Specialized technical maintenance, OEM spare parts dispatch, and industrial equipment support for UAE commercial operations.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Capability 01: Laundry Equipment Repair */}
          <ScrollReveal delayMs={0} className="flex">
            <div className="bg-white rounded-xs border border-slate-200 hover:border-slate-400 transition-colors flex flex-col justify-between overflow-hidden group w-full">
              <div className="aspect-[16/10] bg-slate-950 relative overflow-hidden border-b border-slate-200">
                <img
                  src="/images/website/home/magnavolt-home-laundry.png"
                  alt="Commercial Laundry Equipment Repair"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                />
                <span className="absolute top-3 left-3 bg-[#0B1528] text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded-xs border border-slate-700">
                  CAPABILITY // 01
                </span>
              </div>

              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <h3 className="text-base font-extrabold text-slate-900 uppercase font-display tracking-tight group-hover:text-[#E09C47] transition-colors">
                    LAUNDRY EQUIPMENT REPAIR
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Field technician diagnostic repairs for commercial washer-extractors, tumble dryers, and flatwork ironer finishing machinery.
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <Link to="/services" className="inline-flex items-center text-xs font-bold text-slate-900 hover:text-[#E09C47] uppercase tracking-wider group/link focus:outline-none focus:underline">
                    VIEW SERVICES <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover/link:translate-x-1 transition-transform text-[#E09C47]" />
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Capability 02: Kitchen Technical Services */}
          <ScrollReveal delayMs={60} className="flex">
            <div className="bg-white rounded-xs border border-slate-200 hover:border-slate-400 transition-colors flex flex-col justify-between overflow-hidden group w-full">
              <div className="aspect-[16/10] bg-slate-950 relative overflow-hidden border-b border-slate-200">
                <img
                  src="/images/website/home/magnavolt-home-kitchen.png"
                  alt="Kitchen Technical Services"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                />
                <span className="absolute top-3 left-3 bg-[#0B1528] text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded-xs border border-slate-700">
                  CAPABILITY // 02
                </span>
              </div>

              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <h3 className="text-base font-extrabold text-slate-900 uppercase font-display tracking-tight group-hover:text-[#E09C47] transition-colors">
                    KITCHEN TECHNICAL SERVICES
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Scheduled technical maintenance and diagnostics for commercial dishwashers, industrial ovens, and commercial kitchen machinery.
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <Link to="/services" className="inline-flex items-center text-xs font-bold text-slate-900 hover:text-[#E09C47] uppercase tracking-wider group/link focus:outline-none focus:underline">
                    VIEW SERVICES <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover/link:translate-x-1 transition-transform text-[#E09C47]" />
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Capability 03: Spare Parts Supply */}
          <ScrollReveal delayMs={120} className="flex">
            <div className="bg-white rounded-xs border border-slate-200 hover:border-slate-400 transition-colors flex flex-col justify-between overflow-hidden group w-full">
              <div className="aspect-[16/10] bg-slate-950 relative overflow-hidden border-b border-slate-200">
                <img
                  src="/images/website/home/magnavolt-home-parts.png"
                  alt="OEM Spare Parts Support"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                />
                <span className="absolute top-3 left-3 bg-[#0B1528] text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded-xs border border-slate-700">
                  CAPABILITY // 03
                </span>
              </div>

              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <h3 className="text-base font-extrabold text-slate-900 uppercase font-display tracking-tight group-hover:text-[#E09C47] transition-colors">
                    SPARE PARTS SUPPLY
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Replacement spare parts including door seals, solenoid valves, heating elements, Nomex felt padding, and VFD drive boards.
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <Link to="/parts" className="inline-flex items-center text-xs font-bold text-slate-900 hover:text-[#E09C47] uppercase tracking-wider group/link focus:outline-none focus:underline">
                    BROWSE CATALOG <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover/link:translate-x-1 transition-transform text-[#E09C47]" />
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Capability 04: Refurbished Machines */}
          <ScrollReveal delayMs={180} className="flex">
            <div className="bg-[#0B1528] text-white rounded-xs border border-slate-800 hover:border-slate-700 transition-colors flex flex-col justify-between overflow-hidden group w-full">
              <div className="aspect-[16/10] bg-slate-950 relative overflow-hidden border-b border-slate-800">
                <img
                  src="/images/website/services/magnavolt-services-ironer.png"
                  alt="Refurbished Commercial Machinery Program"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-75"
                />
                <span className="absolute top-3 left-3 bg-[#E09C47] text-slate-950 text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-xs">
                  CAPABILITY // 04
                </span>
                <span className="absolute top-3 right-3 bg-slate-950/80 text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded-xs border border-slate-700">
                  COMING SOON
                </span>
              </div>

              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <h3 className="text-base font-extrabold text-white uppercase font-display tracking-tight group-hover:text-[#E09C47] transition-colors">
                    REFURBISHED MACHINES
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Future offering of refurbished commercial laundry machinery and industrial equipment for UAE operators.
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800">
                  <Link to="/refurbished-machines" className="inline-flex items-center text-xs font-bold text-[#E09C47] hover:text-white uppercase tracking-wider group/link focus:outline-none focus:underline">
                    LEARN MORE <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover/link:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. STRUCTURED OPERATIONAL STANDARDS INFORMATION BAND */}
      <section className="bg-[#0B1528] text-white py-12 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="space-y-1.5 border-l-2 border-[#E09C47] pl-4">
              <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider block">CORPORATE ENTITY</span>
              <h4 className="text-xs font-extrabold text-white uppercase font-display tracking-tight">UAE REGISTERED L.L.C - S.P.C</h4>
              <p className="text-[11px] text-slate-400">Commercial License Dubai, UAE</p>
            </div>

            <div className="space-y-1.5 border-l-2 border-[#E09C47] pl-4">
              <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider block">SPECIALIZATION</span>
              <h4 className="text-xs font-extrabold text-white uppercase font-display tracking-tight">COMMERCIAL LAUNDRY & KITCHEN</h4>
              <p className="text-[11px] text-slate-400">Industrial Machinery Diagnostics</p>
            </div>

            <div className="space-y-1.5 border-l-2 border-[#E09C47] pl-4">
              <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider block">PARTS INVENTORY</span>
              <h4 className="text-xs font-extrabold text-white uppercase font-display tracking-tight">GENUINE OEM SPARE PARTS</h4>
              <p className="text-[11px] text-slate-400">Direct Technical Order Processing</p>
            </div>

            <div className="space-y-1.5 border-l-2 border-[#E09C47] pl-4">
              <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider block">FIELD DISPATCH</span>
              <h4 className="text-xs font-extrabold text-white uppercase font-display tracking-tight">ON-SITE TECHNICIAN UNITS</h4>
              <p className="text-[11px] text-slate-400">Dubai & Abu Dhabi Coverage</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. EDITORIAL TWO-COLUMN PREVENTIVE MAINTENANCE SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch bg-white border border-slate-200 rounded-xs p-6 sm:p-10 shadow-xs">
          {/* Left Column: Technical Inspection Image Frame */}
          <div className="lg:col-span-6 bg-slate-950 rounded-xs overflow-hidden relative min-h-[340px] border border-slate-300 flex flex-col justify-end group">
            <img
              src="/images/website/home/magnavolt-home-audit.png"
              alt="MAGNAVOLT Technical Inspection"
              className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528] via-[#0B1528]/30 to-transparent" />
            
            <div className="relative z-10 p-6 space-y-2 bg-[#0B1528]/95 border-t border-slate-800">
              <span className="text-[10px] font-mono font-bold text-[#E09C47] uppercase tracking-widest block">
                FIELD TECHNICAL DIAGNOSTICS
              </span>
              <h3 className="text-base font-extrabold uppercase text-white font-display tracking-tight">
                ON-SITE MACHINERY INSPECTION
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-md">
                Certified technicians evaluate electrical, mechanical, and heating sub-systems to maintain operational safety.
              </p>
            </div>
          </div>

          {/* Right Column: Structured Technical Audit Information */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-xs font-mono font-bold text-[#E09C47] uppercase tracking-widest">
                  SERVICE PROTOCOL
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
                  Preventive Maintenance Audits
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Extend commercial equipment lifespan and minimize unexpected breakdowns with MAGNAVOLT's structured technical audit plans for commercial laundries, hotels, and textile processors.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start space-x-3 p-3 rounded-xs bg-slate-50 border border-slate-200">
                  <div className="w-5 h-5 rounded-xs bg-[#0B1528] text-[#E09C47] flex items-center justify-center font-mono text-[10px] font-bold shrink-0 mt-0.5">
                    01
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-900 uppercase font-display">Scheduled Diagnostic Inspections</h4>
                    <p className="text-[11px] text-slate-600">Comprehensive electrical wiring, bearing play, and steam valve integrity checks.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 rounded-xs bg-slate-50 border border-slate-200">
                  <div className="w-5 h-5 rounded-xs bg-[#0B1528] text-[#E09C47] flex items-center justify-center font-mono text-[10px] font-bold shrink-0 mt-0.5">
                    02
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-900 uppercase font-display">OEM Component Testing & Calibration</h4>
                    <p className="text-[11px] text-slate-600">VFD inverter tuning, temperature sensor calibration, and safety interlock verification.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 rounded-xs bg-slate-50 border border-slate-200">
                  <div className="w-5 h-5 rounded-xs bg-[#0B1528] text-[#E09C47] flex items-center justify-center font-mono text-[10px] font-bold shrink-0 mt-0.5">
                    03
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-900 uppercase font-display">Asset Lifespan Optimization</h4>
                    <p className="text-[11px] text-slate-600">Detailed technical reports documenting component wear and recommended maintenance timelines.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center space-x-2 text-xs font-bold text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-[#E09C47]" />
                <span>COMMERCIAL MAINTENANCE CONTRACTS</span>
              </div>

              <Link
                to="/request-service"
                className="inline-flex items-center justify-center bg-[#0B1528] hover:bg-slate-800 active:scale-[0.98] text-white px-6 py-3 rounded-md font-extrabold text-xs uppercase tracking-widest transition-all shadow-xs focus:outline-none focus:ring-2 focus:ring-slate-700"
              >
                <span>BOOK INSPECTION</span>
                <ArrowRight className="w-3.5 h-3.5 ml-2 text-[#E09C47]" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
