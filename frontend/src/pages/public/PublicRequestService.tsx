import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Loader2, Phone, Mail, Upload, ShieldCheck, MapPin } from 'lucide-react';
import { publicService, PublicInquiryResult } from '../../services/publicService';

export const PublicRequestService: React.FC = () => {
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [equipmentType, setEquipmentType] = useState('');
  const [brand, setBrand] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [operatingHours, setOperatingHours] = useState('');
  const [faultDescription, setFaultDescription] = useState('');
  const [urgencyLevel, setUrgencyLevel] = useState<'Routine' | 'Priority' | 'Emergency'>('Routine');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PublicInquiryResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!contactPerson.trim()) {
      setError('Please provide your contact name.');
      return;
    }
    if (!phone.trim()) {
      setError('Please provide a contact phone number.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please provide a valid email address.');
      return;
    }
    if (!faultDescription.trim()) {
      setError('Please describe your technical problem or service requirement.');
      return;
    }

    setError(null);
    setSubmitting(true);

    // Split contact name into First / Last Name
    const parts = contactPerson.trim().split(' ');
    const firstName = parts[0] || 'Customer';
    const lastName = parts.slice(1).join(' ') || 'Representative';

    const fullDescription = `[Urgency: ${urgencyLevel}] ${brand ? `[Brand: ${brand}] ` : ''}${serialNumber ? `[Serial: ${serialNumber}] ` : ''}${operatingHours ? `[Runtime: ${operatingHours}hrs] ` : ''}${faultDescription.trim()}`;

    try {
      const response = await publicService.submitInquiry({
        firstName,
        lastName,
        phone: phone.trim(),
        email: email.trim(),
        companyName: companyName.trim() || undefined,
        equipmentType: equipmentType.trim() || undefined,
        problemDescription: fullDescription,
      });

      setResult(response);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to submit service ticket. Please check your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <div className="bg-white p-8 sm:p-12 rounded-xl border border-slate-300 shadow-xl text-center space-y-6">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-widest">TICKET CREATED IN ERP</span>
            <h1 className="text-3xl font-extrabold text-slate-900 uppercase font-display">Technical Request Logged</h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
              Your service request ticket has been initiated in the MAGNAVOLT ERP system. Our technical dispatch desk is reviewing your ticket details.
            </p>
          </div>

          <div className="p-6 rounded-lg bg-[#0B1528] text-white space-y-2 max-w-md mx-auto shadow-md">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Service Ticket Reference Code</span>
            <div className="text-3xl font-black text-[#E09C47] font-mono tracking-wider">{result.referenceCode}</div>
            <span className="text-[11px] text-slate-400 block pt-1">Created: {new Date(result.createdAt).toLocaleString()}</span>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-center">
            <button
              onClick={() => {
                setResult(null);
                setFaultDescription('');
              }}
              className="px-6 py-3 rounded border border-slate-300 text-slate-800 font-extrabold text-xs uppercase tracking-wider hover:bg-slate-50 transition-all"
            >
              Submit Another Technical Ticket
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      {/* 1. HEADER (Matching Figma Design Exactly) */}
      <div className="space-y-3 max-w-3xl">
        <div className="inline-block bg-[#0B1528] text-white font-extrabold text-[11px] uppercase tracking-widest px-3 py-1 rounded-sm">
          TECHNICAL SUPPORT
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold uppercase text-slate-900 font-display tracking-tight leading-tight">
          Professional Technical Support Request
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Ensure your industrial assets receive the precision care they require. Complete the detailed assessment below to initiate a technical service ticket.
        </p>
      </div>

      {/* 2. MAIN 2-COLUMN GRID (Form + Sidebar) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Form (8 Cols) */}
        <div className="lg:col-span-8 bg-white p-8 sm:p-10 rounded-xl border border-slate-300 shadow-xs space-y-8">
          {error && (
            <div className="p-4 rounded bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Section 01: Company & Contact Information */}
            <div className="space-y-4">
              <h3 className="text-base font-extrabold uppercase text-slate-900 font-display border-b border-slate-200 pb-2">
                01. Company & Contact Information
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                    COMPANY NAME
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Al-Dhahiri Industries"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                    CONTACT PERSON <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                    EMAIL ADDRESS <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="corporate@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                    PHONE NUMBER <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+971 -- --- ----"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 02: Equipment Technical Data */}
            <div className="space-y-4">
              <h3 className="text-base font-extrabold uppercase text-slate-900 font-display border-b border-slate-200 pb-2">
                02. Equipment Technical Data
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                    EQUIPMENT TYPE
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Commercial Washer-Extractor / Flatwork Ironer"
                    value={equipmentType}
                    onChange={(e) => setEquipmentType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                    BRAND / MANUFACTURER
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Electrolux, Girbau, Primus, Siemens"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                    SERIAL NUMBER
                  </label>
                  <input
                    type="text"
                    placeholder="Alpha-numeric identifier"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                    OPERATING HOURS
                  </label>
                  <input
                    type="text"
                    placeholder="Approximate runtime"
                    value={operatingHours}
                    onChange={(e) => setOperatingHours(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                    FAULT DESCRIPTION <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Provide a detailed technical description of the malfunction or observed symptoms..."
                    value={faultDescription}
                    onChange={(e) => setFaultDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-xs text-slate-900 focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 03: Urgency & Documentation */}
            <div className="space-y-4">
              <h3 className="text-base font-extrabold uppercase text-slate-900 font-display border-b border-slate-200 pb-2">
                03. Urgency & Documentation
              </h3>

              <div className="space-y-2">
                <label className="block text-xs font-extrabold uppercase text-slate-700">URGENCY LEVEL</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setUrgencyLevel('Routine')}
                    className={`p-3 rounded border text-center font-bold text-xs transition-all ${
                      urgencyLevel === 'Routine'
                        ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                        : 'border-slate-300 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <div className="uppercase">Routine</div>
                    <div className="text-[10px] font-normal opacity-80">72-hour Response</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUrgencyLevel('Priority')}
                    className={`p-3 rounded border text-center font-bold text-xs transition-all ${
                      urgencyLevel === 'Priority'
                        ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                        : 'border-slate-300 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <div className="uppercase">Priority</div>
                    <div className="text-[10px] font-normal opacity-80">24-hour Response</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUrgencyLevel('Emergency')}
                    className={`p-3 rounded border text-center font-bold text-xs transition-all ${
                      urgencyLevel === 'Emergency'
                        ? 'border-[#E09C47] bg-[#E09C47] text-slate-950 shadow-xs'
                        : 'border-slate-300 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <div className="uppercase">Emergency</div>
                    <div className="text-[10px] font-bold text-slate-900">Immediate Dispatch</div>
                  </button>
                </div>
              </div>

              {/* Fault Media Upload Dashed Zone */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-extrabold uppercase text-slate-700">FAULT MEDIA UPLOAD</label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center bg-slate-50/50 hover:bg-slate-50 transition-colors">
                  <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-800">Drag and drop technical files</p>
                  <p className="text-[11px] text-slate-500">Accepts high-res images, video diagnostic clips, or PDF schematics (Max 50MB)</p>
                </div>
              </div>
            </div>

            {/* Action Button & Legal Note */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#0B1528] hover:bg-slate-800 text-white px-8 py-4 rounded font-extrabold text-xs uppercase tracking-widest shadow transition-all disabled:opacity-50"
              >
                {submitting ? (
                  <span className="flex items-center">
                    <Loader2 className="w-4 h-4 mr-2 animate-spin text-[#E09C47]" />
                    LOGGING TICKET...
                  </span>
                ) : (
                  'SUBMIT SERVICE TICKET'
                )}
              </button>

              <span className="text-[11px] text-slate-500">
                By submitting, you agree to our <span className="underline cursor-pointer">HSE Compliance Protocols</span>.
              </span>
            </div>
          </form>
        </div>

        {/* Right Info Sidebar (4 Cols matching Figma design) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Card 1: Immediate Assistance */}
          <div className="bg-white p-6 rounded-xl border border-slate-300 border-t-4 border-t-[#E09C47] shadow-xs space-y-4">
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 font-display border-b border-slate-100 pb-2">
              IMMEDIATE ASSISTANCE
            </h4>
            <div className="space-y-3 text-xs">
              <div className="flex items-start space-x-3">
                <Phone className="w-4 h-4 text-[#E09C47] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-bold">24/7 HOTLINE (UAE)</span>
                  <a href="tel:+97148889900" className="font-extrabold text-slate-900 text-sm hover:text-[#E09C47]">
                    +971 4 888 9900
                  </a>
                </div>
              </div>

              <div className="flex items-start space-x-3 pt-2">
                <Mail className="w-4 h-4 text-[#E09C47] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-bold">TECHNICAL SUPPORT</span>
                  <a href="mailto:support@magnavolt.ae" className="font-bold text-slate-900 hover:text-[#E09C47]">
                    support@magnavolt.ae
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Operating Hours */}
          <div className="bg-white p-6 rounded-xl border border-slate-300 shadow-xs space-y-3 text-xs">
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 font-display border-b border-slate-100 pb-2">
              OPERATING HOURS (GST)
            </h4>
            <div className="space-y-2 text-slate-700">
              <div className="flex justify-between border-b border-slate-100 pb-1">
                <span>Standard Support</span>
                <strong className="text-slate-900 font-mono">08:00 - 18:00</strong>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1">
                <span>Mon - Fri</span>
                <strong className="text-slate-900">Full Team</strong>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1">
                <span>Saturday</span>
                <strong className="text-slate-900">Emergency Only</strong>
              </div>
              <div className="flex justify-between text-[#E09C47] font-extrabold pt-1">
                <span>Emergency Response</span>
                <span>24 / 7 / 365</span>
              </div>
            </div>
          </div>

          {/* Card 3: Certification Note */}
          <div className="bg-[#0B1528] text-white p-6 rounded-xl border border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center space-x-2 text-[#E09C47]">
              <ShieldCheck className="w-5 h-5" />
              <h4 className="text-xs font-extrabold uppercase font-display tracking-wide">ISO 9001:2015 Certified</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Magnavolt Technical Services adheres to the highest international standards of safety and technical precision in industrial engineering.
            </p>
          </div>

          {/* Card 4: Location Map Container */}
          <div className="bg-slate-900 text-white rounded-xl overflow-hidden border border-slate-800 relative h-36 flex items-end p-4">
            <img
              src="/images/website/request-service/magnavolt-request-location.png"
              alt="MAGNAVOLT Dubai & Abu Dhabi Operations Location"
              className="absolute inset-0 w-full h-full object-cover opacity-60"
            />
            <span className="relative z-10 inline-flex items-center text-[10px] font-extrabold bg-[#0B1528]/90 px-3 py-1 rounded border border-slate-700 text-white uppercase tracking-wider">
              <MapPin className="w-3 h-3 text-[#E09C47] mr-1" /> HQ - ABU DHABI / DUBAI, UAE
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
