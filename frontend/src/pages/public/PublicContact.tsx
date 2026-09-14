import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, ArrowRight, CheckCircle2, PhoneCall, MessageCircle, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { useCompany } from '../../hooks/useCompany';
import { publicService, PublicInquiryResult } from '../../services/publicService';
import { ROUTES } from '../../app/routes';

export const PublicContact: React.FC = () => {
  const { companyInfo, displayPhone, telPhone, whatsAppUrl } = useCompany();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [sector, setSector] = useState('Hospitality & Commercial Laundry');
  const [projectDetails, setProjectDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PublicInquiryResult | null>(null);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanDetails = projectDetails.trim();

    if (!cleanName || !cleanEmail || !cleanPhone || !cleanDetails) {
      setError('Please fill in all required fields marked with an asterisk (*).');
      return;
    }

    const nameParts = cleanName.split(/\s+/);
    const firstName = nameParts[0];
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'Inquiry';

    const combinedProblemDescription = `[Sector: ${sector}] ${cleanDetails}`;

    setIsSubmitting(true);
    try {
      const response = await publicService.submitInquiry({
        firstName,
        lastName,
        phone: cleanPhone,
        email: cleanEmail,
        equipmentType: sector,
        problemDescription: combinedProblemDescription,
        urgency: 1, // Routine commercial inquiry
      });

      setResult(response);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        'Failed to submit inquiry. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setFullName('');
    setEmail('');
    setPhone('');
    setSector('Hospitality & Commercial Laundry');
    setProjectDetails('');
    setError(null);
    setResult(null);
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
              Technical Support At Your Service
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
          {/* Division 1: Main Headquarters */}
          <div className="p-6 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-slate-900">
                <MapPin className="w-4 h-4 text-[#E09C47]" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">LOCATION</span>
              </div>
              <h3 className="text-sm font-extrabold uppercase text-slate-900 font-display">Abu Dhabi Headquarters</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {companyInfo?.address || 'Musaffah 32, Abu Dhabi, United Arab Emirates'}
              </p>
            </div>
            <div className="pt-2 text-[11px] font-extrabold font-mono text-[#E09C47] uppercase tracking-wider flex items-center">
              MAIN HEADQUARTERS
            </div>
          </div>

          {/* Division 2: Regional Service Coverage */}
          <div className="p-6 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-slate-900">
                <MapPin className="w-4 h-4 text-[#E09C47]" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">COVERAGE</span>
              </div>
              <h3 className="text-sm font-extrabold uppercase text-slate-900 font-display">UAE Wide Field Dispatch</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Abu Dhabi, Dubai, Sharjah & Northern Emirates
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
                <p>General: <strong className="text-slate-900">{companyInfo?.contactEmail || 'admin@magnavoltuae.com'}</strong></p>
                <p>Support: <strong className="text-slate-900">admin@magnavoltuae.com</strong></p>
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

            {result ? (
              <div className="p-8 rounded-xs bg-emerald-50 border border-emerald-200 text-center space-y-5">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7 text-emerald-600" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-mono font-bold text-emerald-700 uppercase tracking-widest block">
                    INQUIRY RECEIVED //
                  </span>
                  <h3 className="text-xl font-extrabold uppercase text-slate-900 font-display">
                    Thank You For Reaching Out
                  </h3>
                  <p className="text-xs text-slate-600 max-w-md mx-auto">
                    Your inquiry has been registered in our technical dispatch system. Our commercial operations desk will review your requirements and respond promptly.
                  </p>
                </div>

                <div className="p-5 rounded-xs bg-[#0B1528] text-white space-y-2 max-w-sm mx-auto border border-slate-800 shadow-xs">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                    Service Reference Code
                  </span>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#E09C47] font-mono tracking-wider">
                    {result.referenceCode}
                  </div>
                  <span className="text-[10px] text-slate-400 block pt-1">
                    Save this reference code for updates and inquiries.
                  </span>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="inline-flex items-center justify-center bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 px-4 py-2.5 rounded-md font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs"
                  >
                    <RefreshCw className="w-3.5 h-3.5 mr-2 text-slate-500" />
                    Submit Another Inquiry
                  </button>

                  <Link
                    to={ROUTES.PUBLIC.HOME}
                    className="inline-flex items-center justify-center bg-[#0B1528] hover:bg-slate-800 text-white px-5 py-2.5 rounded-md font-bold text-xs uppercase tracking-wider transition-all shadow-xs"
                  >
                    Return to Home
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-4">
                {error && (
                  <div className="p-3.5 rounded-md bg-rose-50 border border-rose-200 flex items-start space-x-2.5 text-rose-700 text-xs">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div className="font-medium leading-relaxed">{error}</div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      FULL NAME <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      disabled={isSubmitting}
                      placeholder="e.g. Sultan Al-Maktoum"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none disabled:bg-slate-100 disabled:cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      COMPANY EMAIL <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      disabled={isSubmitting}
                      placeholder="corporate@company.ae"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none disabled:bg-slate-100 disabled:cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      PHONE NUMBER <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      disabled={isSubmitting}
                      placeholder="+971 50 000 0000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none disabled:bg-slate-100 disabled:cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      SECTOR
                    </label>
                    <select
                      disabled={isSubmitting}
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none disabled:bg-slate-100 disabled:cursor-not-allowed"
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
                      disabled={isSubmitting}
                      placeholder="Briefly describe your equipment service requirements..."
                      value={projectDetails}
                      onChange={(e) => setProjectDetails(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none disabled:bg-slate-100 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center bg-[#0B1528] hover:bg-slate-800 active:scale-[0.98] text-white px-7 py-3.5 rounded-md font-extrabold text-xs uppercase tracking-widest shadow-sm transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-700 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin text-[#E09C47]" />
                        <span>SUBMITTING...</span>
                      </>
                    ) : (
                      <>
                        <span>SUBMIT INQUIRY</span>
                        <ArrowRight className="w-3.5 h-3.5 ml-2 text-[#E09C47]" />
                      </>
                    )}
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
                  className="inline-flex items-center justify-center bg-[#E09C47] hover:bg-[#CD832A] active:scale-[0.98] text-white px-5 py-3.5 rounded-md font-extrabold text-xs uppercase tracking-widest transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E09C47]"
                >
                  <PhoneCall className="w-4 h-4 mr-2 text-white" /> CALL SERVICE DESK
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
