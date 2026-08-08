import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Mail, AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { companyService, CompanyPublicInfo } from '../../services/company.service';

export const PublicContact: React.FC = () => {
  const [companyInfo, setCompanyInfo] = useState<CompanyPublicInfo | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [sector, setSector] = useState('Hospitality & Commercial Laundry');
  const [projectDetails, setProjectDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetchCompanyInfo();
  }, []);

  const fetchCompanyInfo = async () => {
    try {
      const data = await companyService.getPublicInfo();
      setCompanyInfo(data);
    } catch {
      setCompanyInfo({
        companyName: 'MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C',
        address: 'Riyadh Street, Oud Metha, Dubai, UAE',
        city: 'Dubai',
        contactPhone: '+971 4 888 9900',
        contactEmail: 'info@magnavolt.ae',
        website: 'www.magnavolt.ae',
      });
    }
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !projectDetails.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO HEADER (Matching Figma Design Exactly) */}
      <section className="bg-white py-16 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-block bg-[#E09C47] text-slate-950 font-extrabold text-[11px] uppercase tracking-widest px-3.5 py-1.5 rounded-sm">
              ESTABLISHING GLOBAL CONNECTIONS
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold uppercase text-slate-900 font-display tracking-tight leading-tight">
              Engineering Excellence At Your Service
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
              Magnavolt Technical Services provides mission-critical engineering solutions across the UAE. Our team is ready to deploy 24/7 for technical consultations and industrial site requirements.
            </p>
          </div>

          <div className="lg:col-span-4 bg-slate-50 p-6 rounded-xl border-l-4 border-l-[#E09C47] border border-slate-200 shadow-xs space-y-1">
            <h3 className="text-xs font-extrabold uppercase text-slate-900 font-display">Technical Inquiry</h3>
            <p className="text-xs text-slate-600">B2B Response Time: <strong className="text-slate-900">Under 4 Hours</strong></p>
          </div>
        </div>
      </section>

      {/* 2. 4 CONTACT INFO CARDS ROW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Abu Dhabi HQ */}
          <div className="bg-white p-6 rounded-xl border border-slate-300 border-t-4 border-t-[#E09C47] shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <MapPin className="w-5 h-5 text-[#E09C47]" />
              <h3 className="text-sm font-extrabold uppercase text-slate-900 font-display">Abu Dhabi HQ</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Level 14, Sky Tower, Al Reem Island, Abu Dhabi, UAE
              </p>
            </div>
            <a href="https://maps.google.com" target="_blank" rel="noreferrer" className="text-[11px] font-extrabold text-[#E09C47] uppercase tracking-wider flex items-center pt-2">
              VIEW ON MAP <ArrowRight className="w-3 h-3 ml-1" />
            </a>
          </div>

          {/* Card 2: Dubai Office */}
          <div className="bg-white p-6 rounded-xl border border-slate-300 shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <MapPin className="w-5 h-5 text-slate-900" />
              <h3 className="text-sm font-extrabold uppercase text-slate-900 font-display">Dubai Office</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {companyInfo?.address || 'Riyadh Street, Oud Metha, Dubai, UAE'}
              </p>
            </div>
            <a href="https://maps.google.com" target="_blank" rel="noreferrer" className="text-[11px] font-extrabold text-slate-900 uppercase tracking-wider flex items-center pt-2">
              VIEW ON MAP <ArrowRight className="w-3 h-3 ml-1" />
            </a>
          </div>

          {/* Card 3: Inquiries */}
          <div className="bg-white p-6 rounded-xl border border-slate-300 shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <Mail className="w-5 h-5 text-[#E09C47]" />
              <h3 className="text-sm font-extrabold uppercase text-slate-900 font-display">Inquiries</h3>
              <div className="text-xs text-slate-600 space-y-1">
                <p>General: <strong className="text-slate-900">{companyInfo?.contactEmail || 'info@magnavolt.ae'}</strong></p>
                <p>Support: <strong className="text-slate-900">support@magnavolt.ae</strong></p>
              </div>
            </div>
          </div>

          {/* Card 4: Direct Lines */}
          <div className="bg-white p-6 rounded-xl border border-slate-300 shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <Phone className="w-5 h-5 text-slate-900" />
              <h3 className="text-sm font-extrabold uppercase text-slate-900 font-display">Direct Lines</h3>
              <div className="text-xs text-slate-600 space-y-1">
                <p>Main: <strong className="text-slate-900">{companyInfo?.contactPhone || '+971 4 888 9900'}</strong></p>
                <p>Fax: <strong className="text-slate-900">+971 4 888 9901</strong></p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. IN INDUSTRIAL INQUIRY FORM & EMERGENCY HOTLINE (Figma Split Section) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Form (7 Cols) */}
          <div className="lg:col-span-7 bg-white p-8 sm:p-10 rounded-xl border border-slate-300 shadow-xs space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
                Industrial Inquiry
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Fill out the technical requirements form below. Our engineering desk will review your submission and contact you within one business day.
              </p>
            </div>

            {submitted ? (
              <div className="p-6 rounded bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <h3 className="text-sm font-bold text-emerald-900 uppercase">Proposal Request Received</h3>
                <p className="text-xs text-emerald-700">Thank you. An engineering specialist will review your project details and contact you shortly.</p>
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
                      placeholder="Johnathan Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      COMPANY EMAIL <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="j.doe@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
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
                      className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      SECTOR
                    </label>
                    <select
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                    >
                      <option value="Hospitality & Commercial Laundry">Hospitality & Commercial Laundry</option>
                      <option value="Industrial Manufacturing">Industrial Manufacturing</option>
                      <option value="Healthcare & Central Laundries">Healthcare & Central Laundries</option>
                      <option value="Commercial Kitchens">Commercial Kitchens</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      PROJECT DETAILS <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder="Briefly describe the technical scope of your inquiry..."
                      value={projectDetails}
                      onChange={(e) => setProjectDetails(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="bg-[#0B1528] hover:bg-slate-800 text-white px-7 py-3.5 rounded font-extrabold text-xs uppercase tracking-widest shadow transition-all"
                  >
                    SUBMIT PROPOSAL REQUEST
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Gold Emergency Card (5 Cols matching Figma) */}
          <div className="lg:col-span-5 bg-[#E09C47] text-slate-950 p-8 sm:p-10 rounded-xl shadow-md flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <AlertTriangle className="w-8 h-8 text-slate-950" />
              <h3 className="text-2xl font-extrabold uppercase font-display tracking-tight">
                EMERGENCY HOTLINE
              </h3>
              <p className="text-xs font-medium leading-relaxed text-slate-900">
                For critical system failures or immediate technical hazards, our rapid response team is available 24 hours a day, 7 days a week.
              </p>
              <div className="pt-4 text-3xl sm:text-4xl font-black font-mono tracking-wider text-slate-950">
                800-MAGNA-HOT
              </div>
            </div>

            <div>
              <a
                href="tel:+97148889900"
                className="inline-block bg-[#0B1528] hover:bg-slate-800 text-white px-6 py-3.5 rounded font-extrabold text-xs uppercase tracking-widest transition-all shadow"
              >
                CALL EMERGENCY DESK
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4. LOCATION AERIAL SHOWCASE BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="w-full h-80 bg-slate-900 rounded-xl overflow-hidden relative border border-slate-800 shadow-md flex items-end p-6">
          <img
            src="https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1600&q=80"
            alt="Dubai & Abu Dhabi Operations Aerial View"
            className="absolute inset-0 w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528] via-transparent to-transparent" />
          
          <div className="relative z-10 flex flex-wrap gap-3">
            <span className="bg-[#0B1528]/90 text-white border border-slate-700 px-4 py-2 rounded text-xs font-extrabold uppercase tracking-wider flex items-center">
              <span className="w-2 h-2 rounded-full bg-[#E09C47] mr-2" /> HQ: ABU DHABI
            </span>
            <span className="bg-[#0B1528]/90 text-white border border-slate-700 px-4 py-2 rounded text-xs font-extrabold uppercase tracking-wider flex items-center">
              <span className="w-2 h-2 rounded-full bg-emerald-400 mr-2" /> OPERATIONS: DUBAI
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};
