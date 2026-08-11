import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export const PublicRefurbishedMachines: React.FC = () => {
  return (
    <div className="space-y-16 pb-20">
      {/* 1. HERO SECTION */}
      <section className="bg-[#0B1528] text-white py-16 sm:py-20 border-b border-slate-800 relative overflow-hidden">
        <div 
          className="absolute inset-0 opacity-15 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/website/contact/magnavolt-contact-skyline.png')" }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center space-x-2.5 text-xs font-mono font-bold uppercase tracking-widest text-[#E09C47] border-l-2 border-[#E09C47] pl-3 py-0.5">
              <span>FUTURE EQUIPMENT PROGRAM //</span>
            </div>
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display text-white leading-tight">
                Refurbished Machines — Coming Soon
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl font-normal">
                MAGNAVOLT is preparing a future offering of refurbished commercial equipment. Details and available machines will be announced here when the program launches.
              </p>
            </div>

            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center bg-[#E09C47] hover:bg-amber-500 active:scale-[0.98] text-slate-950 px-8 py-4 rounded-md font-extrabold text-xs uppercase tracking-widest transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-[#0B1528]"
              >
                <span>ENQUIRE ABOUT FUTURE AVAILABILITY</span>
                <ArrowRight className="w-4 h-4 ml-2 text-slate-950" />
              </Link>
            </div>
          </div>

          {/* Hero Industrial Machinery Image Container */}
          <div className="lg:col-span-5">
            <div className="w-full aspect-[4/3] bg-slate-950 rounded-xs overflow-hidden border border-slate-700 shadow-sm relative group">
              <img
                src="/images/website/services/magnavolt-services-laundry.png"
                alt="MAGNAVOLT Commercial Laundry Equipment"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528]/90 via-transparent to-transparent flex items-end p-6">
                <span className="text-xs font-mono font-bold text-[#E09C47] uppercase tracking-wider">
                  COMMERCIAL MACHINERY PROGRAM
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PROGRAM OVERVIEW & ANTICIPATED CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-3xl space-y-2 border-b border-slate-200 pb-3">
          <span className="text-xs font-mono font-bold text-[#E09C47] uppercase tracking-widest block">
            PROGRAM SCOPE
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
            Anticipated Commercial Equipment Scope
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            The MAGNAVOLT refurbished equipment program will aim to support commercial laundries, hotels, and industrial facilities with reliable pre-owned machinery solutions upon official release.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Category 1 */}
          <div className="bg-white p-6 rounded-xs border border-slate-200 space-y-4 shadow-xs">
            <div className="w-8 h-8 rounded-xs bg-slate-900 text-[#E09C47] font-mono font-extrabold text-xs flex items-center justify-center border border-slate-800">
              01
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-slate-900 uppercase font-display">
                Washer-Extractors
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Industrial rigid and flexible mount commercial washing machinery for hospitality and healthcare operations.
              </p>
            </div>
            <span className="inline-block text-[10px] font-mono font-bold text-slate-600 uppercase tracking-wider bg-slate-100 px-2.5 py-1 rounded-xs border border-slate-200">
              PROGRAM SCOPE
            </span>
          </div>

          {/* Category 2 */}
          <div className="bg-white p-6 rounded-xs border border-slate-200 space-y-4 shadow-xs">
            <div className="w-8 h-8 rounded-xs bg-slate-900 text-[#E09C47] font-mono font-extrabold text-xs flex items-center justify-center border border-slate-800">
              02
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-slate-900 uppercase font-display">
                Flatwork Ironers
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Steam, gas, and electric chest ironers and roll finishing machinery for high-volume linen processing.
              </p>
            </div>
            <span className="inline-block text-[10px] font-mono font-bold text-slate-600 uppercase tracking-wider bg-slate-100 px-2.5 py-1 rounded-xs border border-slate-200">
              PROGRAM SCOPE
            </span>
          </div>

          {/* Category 3 */}
          <div className="bg-white p-6 rounded-xs border border-slate-200 space-y-4 shadow-xs">
            <div className="w-8 h-8 rounded-xs bg-slate-900 text-[#E09C47] font-mono font-extrabold text-xs flex items-center justify-center border border-slate-800">
              03
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-slate-900 uppercase font-display">
                Tumble Dryers
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Heavy-duty industrial drying tumblers with heat recovery and moisture sensing capabilities.
              </p>
            </div>
            <span className="inline-block text-[10px] font-mono font-bold text-slate-600 uppercase tracking-wider bg-slate-100 px-2.5 py-1 rounded-xs border border-slate-200">
              PROGRAM SCOPE
            </span>
          </div>
        </div>
      </section>

      {/* 3. WHAT CUSTOMERS CAN EXPECT & SECONDARY VISUAL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0B1528] text-white rounded-xs p-8 sm:p-12 border border-slate-800 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Secondary Visual Image Container */}
          <div className="lg:col-span-5 order-2 lg:order-1">
            <div className="w-full aspect-[4/3] bg-slate-950 rounded-xs overflow-hidden border border-slate-700 shadow-inner group">
              <img
                src="/images/website/services/magnavolt-services-ironer.png"
                alt="Flatwork Ironer Machinery"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4 order-1 lg:order-2">
            <span className="text-xs font-mono text-[#E09C47] uppercase font-extrabold tracking-widest block">
              INFORMATION FOR CLIENTS //
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold uppercase font-display tracking-tight text-white">
              What Customers Can Expect
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              When the refurbished machinery program officially launches, commercial clients will be able to review detailed technical specifications, equipment condition summaries, and submit tailored availability enquiries directly through the MAGNAVOLT platform.
            </p>
            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center text-xs font-extrabold font-mono uppercase tracking-widest text-[#E09C47] hover:text-white transition-colors focus:outline-none focus:underline"
              >
                CONTACT TECHNICAL DISPATCH TEAM &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FINAL CALL TO ACTION CARD */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xs p-10 sm:p-12 text-center space-y-6 border border-slate-200 shadow-xs">
          <div className="max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
              INTERESTED IN FUTURE AVAILABILITY?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Speak with our engineering team to register your commercial equipment requirements or enquire about upcoming machinery releases.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center bg-[#0B1528] hover:bg-slate-800 active:scale-[0.98] text-white px-8 py-3.5 rounded-md font-extrabold text-xs uppercase tracking-widest shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-slate-700"
            >
              ENQUIRE ABOUT REFURBISHED MACHINES
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center justify-center bg-white hover:bg-slate-100 active:scale-[0.98] text-slate-900 border border-slate-300 hover:border-slate-400 px-8 py-3.5 rounded-md font-extrabold text-xs uppercase tracking-widest transition-all focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              VIEW TECHNICAL SERVICES
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
