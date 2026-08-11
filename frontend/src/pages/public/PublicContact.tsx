import React, { useState } from 'react';
import { MapPin, Phone, Mail, ArrowRight, CheckCircle2, PhoneCall, MessageCircle } from 'lucide-react';
import { useCompany } from '../../hooks/useCompany';

export const PublicContact: React.FC = () => {
  const { companyInfo, displayPhone, telPhone, whatsAppUrl } = useCompany();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [sector, setSector] = useState('Hospitality & Commercial Laundry');
  const [projectDetails, setProjectDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !projectDetails.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="space-y-16 pb-20">
      {/* 1. HERO HEADER */}
      <section className="bg-white py-14 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center space-x-2.5 text-xs font-mono font-bold uppercase tracking-widest text-slate-700 border-l-2 border-[#E09C47] pl-3 py-0.5">
              <span>UAE COMMERCIAL OPERATIONS //</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold uppercase text-slate-900 font-display tracking-tight leading-tight">
              Engineering Support At Your Service
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed font-normal">
              MAGNAVOLT TECHNICAL SERVICES provides commercial equipment technical support across the UAE. Our service team is available to assist with technician dispatches and site service inquiries.
            </p>
          </div>

          <div className="lg:col-span-4 bg-slate-50 p-6 rounded-xs border-l-2 border-l-[#E09C47] border border-slate-200 shadow-xs space-y-1">
            <span className="text-[10px] font-mono font-bold text-[#E09C47] uppercase tracking-widest block">
              SERVICE DESK
            </span>
            <h3 className="text-xs font-extrabold uppercase text-slate-900 font-display">Technical Inquiries</h3>
            <p className="text-xs text-slate-600">Operations Desk: <strong className="text-slate-900 font-mono">Standard Business Hours</strong></p>
          </div>
        </div>
      </section>

      {/* 2. UNIFIED CORPORATE OPERATIONS DIRECTORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xs border border-slate-200 shadow-xs overflow-hidden divide-y md:divide-y-0 md:divide-x divide-slate-200 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
          {/* Division 1: Dubai Operations Center */}
          <div className="p-6 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-slate-900">
                <MapPin className="w-4 h-4 text-[#E09C47]" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">LOCATION 01</span>
              </div>
              <h3 className="text-sm font-extrabold uppercase text-slate-900 font-display">Dubai Operations Center</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {companyInfo?.address || 'Riyadh Street, Oud Metha, Dubai, UAE'}
              </p>
            </div>
            <div className="pt-2 text-[11px] font-extrabold font-mono text-[#E09C47] uppercase tracking-wider flex items-center">
              MAIN HEADQUARTERS
            </div>
          </div>

          {/* Division 2: Abu Dhabi Support Desk */}
          <div className="p-6 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-slate-900">
                <MapPin className="w-4 h-4 text-[#E09C47]" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">LOCATION 02</span>
              </div>
              <h3 className="text-sm font-extrabold uppercase text-slate-900 font-display">Abu Dhabi Support Desk</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Musaffah Industrial Area, Abu Dhabi, United Arab Emirates
              </p>
            </div>
            <div className="pt-2 text-[11px] font-extrabold font-mono text-[#E09C47] uppercase tracking-wider flex items-center">
              REGIONAL DISPATCH
            </div>
          </div>

          {/* Division 3: Telephone Lines */}
          <div className="p-6 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-slate-900">
                <Phone className="w-4 h-4 text-[#E09C47]" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">TELECOM</span>
              </div>
              <h3 className="text-sm font-extrabold uppercase text-slate-900 font-display">Telephone & WhatsApp</h3>
              <div className="text-xs text-slate-600 space-y-1 font-mono">
                {displayPhone && (
                  <p>
                    Main:{' '}
                    <a href={`tel:${telPhone}`} className="font-bold text-slate-900 hover:text-[#E09C47] underline">
                      {displayPhone}
                    </a>
                  </p>
                )}
                {whatsAppUrl && (
                  <p>
                    WhatsApp:{' '}
                    <a href={whatsAppUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-emerald-700 hover:underline">
                      Chat Online
                    </a>
                  </p>
                )}
              </div>
            </div>
            <div className="pt-2 text-[11px] font-extrabold font-mono text-slate-500 uppercase tracking-wider">
              MON-SAT / 8:00 AM - 6:00 PM
            </div>
          </div>

          {/* Division 4: Email Inquiries */}
          <div className="p-6 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-slate-900">
                <Mail className="w-4 h-4 text-[#E09C47]" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">EMAIL</span>
              </div>
              <h3 className="text-sm font-extrabold uppercase text-slate-900 font-display">Email Communication</h3>
              <div className="text-xs text-slate-600 space-y-1 font-mono">
                <p>General: <strong className="text-slate-900">{companyInfo?.contactEmail || 'info@magnavolt.ae'}</strong></p>
                <p>Support: <strong className="text-slate-900">service@magnavolt.ae</strong></p>
              </div>
            </div>
            <div className="pt-2 text-[11px] font-extrabold font-mono text-slate-500 uppercase tracking-wider">
              24-HOUR EMAIL REVIEW
            </div>
          </div>
        </div>
      </section>

      {/* 3. INDUSTRIAL INQUIRY FORM & REFINED TECHNICIAN DISPATCH DESK */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Form (7 Cols) */}
          <div className="lg:col-span-7 bg-white p-8 sm:p-10 rounded-xs border border-slate-200 shadow-xs space-y-6">
            <div className="space-y-1 border-b border-slate-100 pb-3">
              <span className="text-xs font-mono font-bold text-[#E09C47] uppercase tracking-widest">
                INQUIRY FORM
              </span>
              <h2 className="text-2xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
                Industrial & Commercial Inquiry
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Fill out your service details below. Our service administration team will review your inquiry and respond during business hours.
              </p>
            </div>

            {submitted ? (
              <div className="p-6 rounded-xs bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <h3 className="text-sm font-bold text-emerald-900 uppercase font-display">Inquiry Received</h3>
                <p className="text-xs text-emerald-700">Thank you. Our service team will review your requirements and contact you shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      FULL NAME <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sultan Al-Maktoum"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      COMPANY EMAIL <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="corporate@company.ae"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      PHONE NUMBER
                    </label>
                    <input
                      type="tel"
                      placeholder="+971 -- --- ----"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      SECTOR
                    </label>
                    <select
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    >
                      <option value="Hospitality & Commercial Laundry">Hospitality & Commercial Laundry</option>
                      <option value="Central Linen Plants">Central Linen Plants</option>
                      <option value="Healthcare Laundries">Healthcare Laundries</option>
                      <option value="Commercial Facilities">Commercial Facilities</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      PROJECT DETAILS <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder="Briefly describe your equipment service requirements..."
                      value={projectDetails}
                      onChange={(e) => setProjectDetails(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center bg-[#0B1528] hover:bg-slate-800 active:scale-[0.98] text-white px-7 py-3.5 rounded-md font-extrabold text-xs uppercase tracking-widest shadow-sm transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-700"
                  >
                    <span>SUBMIT INQUIRY</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-2 text-[#E09C47]" />
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Refined Technician Dispatch Desk Card (5 Cols) */}
          <div className="lg:col-span-5 bg-[#0B1528] text-white p-8 sm:p-10 rounded-xs border border-slate-800 shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="text-xs font-mono text-[#E09C47] uppercase font-extrabold tracking-widest block">
                DIRECT FIELD CONTACT //
              </span>
              <h3 className="text-2xl font-extrabold uppercase font-display tracking-tight text-white">
                TECHNICIAN DISPATCH DESK
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed font-normal">
                For commercial machinery repair requests or maintenance inquiries, contact our service administration desk directly.
              </p>
              {displayPhone && (
                <div className="pt-4 text-3xl sm:text-4xl font-extrabold font-mono tracking-wider text-[#E09C47]">
                  {displayPhone}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {telPhone && displayPhone && (
                <a
                  href={`tel:${telPhone}`}
                  aria-label={`Call Service Desk directly at ${displayPhone}`}
                  className="inline-flex items-center justify-center bg-[#E09C47] hover:bg-amber-500 active:scale-[0.98] text-slate-950 px-5 py-3.5 rounded-md font-extrabold text-xs uppercase tracking-widest transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                >
                  <PhoneCall className="w-4 h-4 mr-2 text-slate-950" /> CALL SERVICE DESK
                </a>
              )}

              {whatsAppUrl && (
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat with Service Desk on WhatsApp"
                  className="inline-flex items-center justify-center bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white px-5 py-3.5 rounded-md font-extrabold text-xs uppercase tracking-widest transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                >
                  <MessageCircle className="w-4 h-4 mr-2 text-white" /> CHAT ON WHATSAPP
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. LOCATION AERIAL SHOWCASE BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="w-full h-72 bg-slate-950 rounded-xs overflow-hidden relative border border-slate-800 shadow-xs flex items-end p-6">
          <img
            src="/images/website/contact/magnavolt-contact-skyline.png"
            alt="Dubai & Abu Dhabi Commercial Skyline Context"
            className="absolute inset-0 w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528] via-transparent to-transparent" />
          
          <div className="relative z-10 flex flex-wrap gap-3">
            <span className="bg-[#0B1528]/95 text-white border border-slate-700 px-3.5 py-1.5 rounded-xs text-[11px] font-mono font-bold uppercase tracking-wider flex items-center">
              <span className="w-2 h-2 rounded-full bg-[#E09C47] mr-2" /> ABU DHABI DESK
            </span>
            <span className="bg-[#0B1528]/95 text-white border border-slate-700 px-3.5 py-1.5 rounded-xs text-[11px] font-mono font-bold uppercase tracking-wider flex items-center">
              <span className="w-2 h-2 rounded-full bg-emerald-400 mr-2" /> DUBAI OPERATIONS CENTER
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};
