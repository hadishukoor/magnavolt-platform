import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Wrench, CheckCircle2, ArrowRight } from 'lucide-react';
import { ScrollReveal } from '../../components/common/ScrollReveal';

export const PublicAbout: React.FC = () => {
  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO BANNER SECTION */}
      <section className="bg-[#0B1528] text-white py-16 border-b border-slate-800">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="space-y-3 max-w-3xl">
              <span className="text-[#E09C47] text-xs font-mono font-bold uppercase tracking-widest block">
                ORGANIZATION OVERVIEW //
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display leading-tight">
                Magnavolt Technical Services L.L.C - S.P.C.
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C is a UAE-registered commercial technical services company providing specialized maintenance, diagnostic repairs, and engineering support for commercial laundry equipment and industrial machinery across Dubai and Abu Dhabi.
              </p>
            </div>

            {/* Full Width Industrial Facility Hero Image Container */}
            <div className="w-full aspect-[21/9] bg-slate-900 rounded-xs overflow-hidden relative border border-slate-800 shadow-sm">
              <img
                src="/images/website/about/magnavolt-about-hero.png"
                alt="MAGNAVOLT Commercial Operations Facility"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528] via-transparent to-transparent" />
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 2. OUR MISSION SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <ScrollReveal delayMs={0} className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold text-[#E09C47] uppercase tracking-widest block">
                CORE PURPOSE
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
                Our Engineering Mission
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                To support commercial laundry operators, hotels, and facility managers across the UAE through prompt technician dispatch, accurate diagnosis, and certified OEM equipment maintenance.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-start space-x-4 p-4 rounded-xs bg-slate-50 border border-slate-200">
                <Wrench className="w-5 h-5 text-[#E09C47] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold uppercase text-slate-900 font-display">Technical Accuracy</h4>
                  <p className="text-xs text-slate-600">Thorough diagnostic analysis of electrical control circuits, VFD motor inverters, and mechanical assemblies.</p>
                </div>
              </div>

              <div className="flex items-start space-x-4 p-4 rounded-xs bg-slate-50 border border-slate-200">
                <ShieldCheck className="w-5 h-5 text-[#E09C47] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold uppercase text-slate-900 font-display">Equipment Reliability</h4>
                  <p className="text-xs text-slate-600">Minimizing unplanned machinery downtime for commercial hotel laundries and industrial processing plants.</p>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Column: Mission Image Container */}
          <ScrollReveal delayMs={60} className="lg:col-span-6">
            <div className="bg-slate-950 rounded-xs overflow-hidden border border-slate-300 shadow-xs aspect-[4/3] relative group">
              <img
                src="/images/website/about/magnavolt-about-mission.png"
                alt="MAGNAVOLT Technician servicing electrical panel"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528]/80 via-transparent to-transparent flex items-end p-6">
                <span className="text-[10px] font-mono font-bold text-[#E09C47] uppercase tracking-wider">
                  FIELD TECHNICAL SERVICING
                </span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. TECHNICAL FIELD SUPPORT SECTION */}
      <section className="bg-white py-14 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <ScrollReveal>
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-[#E09C47] uppercase tracking-widest block">
                FIELD CAPABILITIES
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
                Technical Field Support
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Our service department consists of experienced field technicians specializing in heavy commercial machinery.
              </p>
            </div>
          </ScrollReveal>

          {/* Top Row: 3 Blocks */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Block 1: Technical Field Team Card */}
            <ScrollReveal delayMs={0} className="flex">
              <div className="bg-slate-50 p-8 rounded-xs border border-slate-200 shadow-xs flex flex-col justify-between space-y-6 w-full">
                <div className="space-y-3">
                  <Wrench className="w-6 h-6 text-[#E09C47]" />
                  <h3 className="text-base font-extrabold uppercase text-slate-900 font-display">Specialized Technicians</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Technicians trained in diagnosing commercial washer VFD inverters, burner assemblies, steam traps, and pneumatic control valves.
                  </p>
                </div>
                <div className="inline-block bg-[#0B1528] text-white px-3 py-1.5 rounded-xs text-[10px] font-extrabold uppercase tracking-widest w-fit font-mono border border-slate-800">
                  FIELD TECHNICIAN DISPATCH
                </div>
              </div>
            </ScrollReveal>

            {/* Block 2: Field Engineer Photo Container */}
            <ScrollReveal delayMs={60} className="flex">
              <div className="bg-slate-950 rounded-xs overflow-hidden border border-slate-300 shadow-xs aspect-[4/3] md:aspect-auto relative group w-full">
                <img
                  src="/images/website/about/magnavolt-about-engineer.png"
                  alt="MAGNAVOLT Field Engineer Supervisor"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528]/80 via-transparent to-transparent flex items-end p-4">
                  <span className="text-[10px] font-mono font-bold text-[#E09C47] uppercase">
                    ENGINEERING SUPERVISION
                  </span>
                </div>
              </div>
            </ScrollReveal>

            {/* Block 3: Navy Metric Card SLA */}
            <ScrollReveal delayMs={120} className="flex">
              <div className="bg-[#0B1528] text-white p-8 rounded-xs border border-slate-800 shadow-xs flex flex-col justify-center items-center text-center space-y-2 w-full">
                <span className="text-4xl font-extrabold text-[#E09C47] font-display">SLA</span>
                <span className="text-xs font-extrabold uppercase tracking-widest text-slate-200 font-display">MAINTENANCE CONTRACTS</span>
                <p className="text-[11px] text-slate-400 max-w-xs pt-1">Scheduled technical inspection contracts for commercial hotel laundries.</p>
              </div>
            </ScrollReveal>
          </div>

          {/* Bottom Row: 3 Division Cards */}
          <ScrollReveal>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-50 p-6 rounded-xs border border-slate-200 space-y-2">
                <h4 className="text-xs font-extrabold uppercase text-slate-900 font-display">Washer & Dryer Systems</h4>
                <p className="text-xs text-slate-600 leading-relaxed">Diagnostics and overhauls for commercial washing machines, extractors, and tumble dryers.</p>
              </div>

              <div className="bg-slate-50 p-6 rounded-xs border border-slate-200 space-y-2">
                <h4 className="text-xs font-extrabold uppercase text-slate-900 font-display">Ironer & Finishing Line</h4>
                <p className="text-xs text-slate-600 leading-relaxed">Nomex felt wrapping, steam trap maintenance, and drive belt adjustments for flatwork ironers.</p>
              </div>

              <div className="bg-slate-50 p-6 rounded-xs border border-slate-200 space-y-2">
                <h4 className="text-xs font-extrabold uppercase text-slate-900 font-display">Electrical & Pneumatic Controls</h4>
                <p className="text-xs text-slate-600 leading-relaxed">Troubleshooting solenoid valves, thermostat sensors, and digital microprocessor controllers.</p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. CORPORATE IDENTIFICATION & LEGAL REGISTRATION */}
      <ScrollReveal>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-[#E09C47] uppercase tracking-widest">
                CORPORATE REGISTRATION
              </span>
              <h2 className="text-2xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
                Company Identification & Compliance
              </h2>
            </div>

            <div className="flex items-center space-x-3 text-xs font-extrabold font-mono">
              <span className="px-3 py-1.5 rounded-xs border border-slate-300 text-slate-800 bg-slate-50">DED: CN-1092834</span>
              <span className="px-3 py-1.5 rounded-xs border border-[#E09C47] text-[#E09C47] bg-amber-50">TRN: 100293847500003</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xs border border-slate-200 space-y-3 shadow-xs">
              <div className="flex items-center space-x-2 text-[#E09C47]">
                <CheckCircle2 className="w-5 h-5" />
                <h3 className="text-xs font-extrabold uppercase text-slate-900 font-display">Commercial Registration</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C is an officially registered Sole Proprietorship Company (S.P.C) authorized for commercial equipment installation, maintenance, and technical repair services in the United Arab Emirates.
              </p>
              <div className="pt-2 text-[11px] text-slate-500 border-t border-slate-100 font-mono">
                Operations Center: Riyadh Street, Oud Metha, Dubai, UAE
              </div>
            </div>

            <div className="bg-white p-6 rounded-xs border border-slate-200 space-y-3 shadow-xs">
              <div className="flex items-center space-x-2 text-[#E09C47]">
                <ShieldCheck className="w-5 h-5" />
                <h3 className="text-xs font-extrabold uppercase text-slate-900 font-display">Federal Tax Compliance</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Registered with the UAE Federal Tax Authority (FTA) under Tax Registration Number 100293847500003, issuing commercial invoices in UAE Dirhams (AED).
              </p>
              <div className="pt-2 text-[11px] text-slate-500 border-t border-slate-100 font-mono">
                Official Contact: +971 4 888 9900 / info@magnavolt.ae
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* 5. ACTION CTA CARD */}
      <ScrollReveal>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#0B1528] text-white rounded-xs p-10 sm:p-12 text-center space-y-6 border border-slate-800 shadow-sm">
            <div className="max-w-xl mx-auto space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold uppercase font-display tracking-tight text-white">
                Request On-Site Technical Support
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Discuss your commercial machinery service requirements or schedule a preventive maintenance audit today.
              </p>
            </div>
            <div>
              <Link
                to="/request-service"
                className="inline-flex items-center bg-[#E09C47] hover:bg-amber-600 text-slate-950 px-8 py-4 rounded-xs font-extrabold text-xs uppercase tracking-widest transition-all shadow-xs"
              >
                BOOK SERVICE INSPECTION <ArrowRight className="w-4 h-4 ml-2 text-slate-950" />
              </Link>
            </div>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
};
