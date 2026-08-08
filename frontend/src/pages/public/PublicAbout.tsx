import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Award, Wrench, CheckCircle } from 'lucide-react';

export const PublicAbout: React.FC = () => {
  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO BANNER (Matching Figma Design Exactly) */}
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
              A leader in the UAE's industrial technical services landscape, Magnavolt provides high-precision engineering solutions for power systems, industrial automation, and commercial machinery maintenance.
            </p>
          </div>

          {/* Full Width Hero Image Container */}
          <div className="w-full aspect-[21/9] bg-slate-900 rounded-xl overflow-hidden relative border border-slate-800 shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1600&q=80"
              alt="Industrial Engineering Facility"
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528] via-transparent to-transparent" />
          </div>
        </div>
      </section>

      {/* 2. OUR MISSION SECTION (Figma Two-Column Layout with Framed Image Accent) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
                Our Mission
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                To drive the UAE industrial sector forward through uncompromising engineering excellence. We specialize in complex technical challenges, ensuring that critical infrastructure remains operational, safe, and efficient.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex items-start space-x-4 p-4 rounded bg-slate-50 border border-slate-200">
                <Wrench className="w-6 h-6 text-[#E09C47] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold uppercase text-slate-900 font-display">Industrial Precision</h4>
                  <p className="text-xs text-slate-600">Execution to micron-level accuracy across all mechanical and electrical installations.</p>
                </div>
              </div>

              <div className="flex items-start space-x-4 p-4 rounded bg-slate-50 border border-slate-200">
                <ShieldCheck className="w-6 h-6 text-[#E09C47] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold uppercase text-slate-900 font-display">Structural Integrity</h4>
                  <p className="text-xs text-slate-600">Reinforcing the backbone of UAE's heavy industry with certified durability.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Framed Image Panel matching Figma border styling */}
          <div className="lg:col-span-6 relative">
            <div className="absolute -top-3 -right-3 w-full h-full border-2 border-[#E09C47] rounded-xl z-0 hidden sm:block" />
            <div className="relative z-10 bg-slate-900 rounded-xl overflow-hidden border border-slate-200 shadow-md aspect-[4/3]">
              <img
                src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80"
                alt="Engineer servicing electrical control panel"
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
              Engineering Leadership
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Our strength lies in our multidisciplinary team of certified specialists.
            </p>
          </div>

          {/* Top Row: 3 Blocks */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Block 1: Technical Experts Card */}
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <Award className="w-8 h-8 text-[#E09C47]" />
                <h3 className="text-base font-extrabold uppercase text-slate-900 font-display">Technical Experts</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Our senior engineers hold international certifications with decades of collective experience in the petrochemical and manufacturing sectors.
                </p>
              </div>
              <div className="inline-block bg-[#0B1528] text-white px-3 py-1.5 rounded text-[10px] font-extrabold uppercase tracking-widest w-fit">
                15+ YEARS AVG. EXPERIENCE
              </div>
            </div>

            {/* Block 2: Engineer Photo Container */}
            <div className="bg-slate-900 rounded-xl overflow-hidden relative border border-slate-200 shadow-xs aspect-[4/3] md:aspect-auto">
              <img
                src="https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=800&q=80"
                alt="MAGNAVOLT Engineer"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Block 3: Navy Metric Card 100% Certified */}
            <div className="bg-[#0B1528] text-white p-8 rounded-xl border border-slate-800 shadow-xs flex flex-col justify-center items-center text-center space-y-2">
              <span className="text-5xl font-extrabold text-[#E09C47] font-display">100%</span>
              <span className="text-xs font-extrabold uppercase tracking-widest text-slate-200">CERTIFIED ENGINEERS</span>
            </div>
          </div>

          {/* Bottom Row: 3 Division Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-2">
              <h4 className="text-xs font-extrabold uppercase text-slate-900 font-display">Electrical Division</h4>
              <p className="text-xs text-slate-600">Specialists in high-voltage power distribution and grid synchronization.</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-2">
              <h4 className="text-xs font-extrabold uppercase text-slate-900 font-display">Mechanical Division</h4>
              <p className="text-xs text-slate-600">Focusing on rotating equipment, hydraulic systems, and structural fabrication.</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-2">
              <h4 className="text-xs font-extrabold uppercase text-slate-900 font-display">Automation & Controls</h4>
              <p className="text-xs text-slate-600">Implementing Industry 4.0 standards and Siemens/Schneider PLC systems.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. COMPLIANCE & CERTIFICATIONS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
              Compliance & Certifications
            </h2>
            <p className="text-xs text-slate-600">Our operations adhere to the highest international standards for quality management and safety.</p>
          </div>

          <div className="flex items-center space-x-3 text-xs font-extrabold">
            <span className="px-3 py-1.5 rounded border border-slate-300 text-slate-800">ISO 9001:2015</span>
            <span className="px-3 py-1.5 rounded border border-[#E09C47] text-[#E09C47]">HSE COMPLIANT</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center space-x-2 text-[#E09C47]">
              <CheckCircle className="w-5 h-5" />
              <h3 className="text-xs font-extrabold uppercase text-slate-900 font-display">Quality Assurance</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              We maintain a rigorous ISO-certified Quality Management System that governs every stage of project delivery, from initial procurement to final commissioning and testing.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center space-x-2 text-[#E09C47]">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="text-xs font-extrabold uppercase text-slate-900 font-display">HSE Excellence</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Our "Zero-Harm" HSE policy ensures that safety is embedded in our culture. We comply with all UAE federal industrial safety regulations and international OHSAS standards.
            </p>
          </div>
        </div>
      </section>

      {/* 5. PARTNER BANNER SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0B1528] text-white rounded-2xl p-10 sm:p-12 text-center space-y-6 border border-slate-800 shadow-xl">
          <div className="max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold uppercase font-display tracking-tight">
              Partner with Magnavolt
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Discuss your technical requirements with our engineering team today.
            </p>
          </div>
          <div>
            <Link
              to="/contact"
              className="inline-block bg-[#E09C47] hover:bg-amber-600 text-slate-950 px-8 py-3.5 rounded font-extrabold text-xs uppercase tracking-widest transition-all shadow-md"
            >
              CONSULT OUR EXPERTS
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
