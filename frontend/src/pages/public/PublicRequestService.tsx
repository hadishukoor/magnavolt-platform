import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Loader2, Phone, Mail, Upload, MapPin, ArrowRight } from 'lucide-react';
import { publicService, PublicInquiryResult } from '../../services/publicService';
import { ScrollReveal } from '../../components/common/ScrollReveal';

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
      <div className="max-w-3xl mx-auto px-4 py-12">
        <ScrollReveal>
          <div className="bg-white p-8 sm:p-12 rounded-xs border border-slate-200 shadow-xs text-center space-y-6">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-xs border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-mono font-bold text-emerald-600 uppercase tracking-widest block">
                TICKET LOGGED IN MAGNAVOLT ERP //
              </span>
              <h1 className="text-3xl font-extrabold text-slate-900 uppercase font-display tracking-tight">
                Technical Ticket Created
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                Your service request ticket has been recorded in the MAGNAVOLT ERP system. Our service administration desk is reviewing your ticket details.
              </p>
            </div>

            <div className="p-6 rounded-xs bg-[#0B1528] text-white space-y-2 max-w-md mx-auto border border-slate-800 shadow-xs">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Service Ticket Reference Code</span>
              <div className="text-3xl font-extrabold text-[#E09C47] font-mono tracking-wider">{result.referenceCode}</div>
              <span className="text-[10px] font-mono text-slate-400 block pt-1">Created: {new Date(result.createdAt).toLocaleString()}</span>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-center">
              <button
                onClick={() => {
                  setResult(null);
                  setFaultDescription('');
                }}
                className="px-6 py-3 rounded-xs border border-slate-300 text-slate-800 font-extrabold text-xs font-mono uppercase tracking-wider hover:bg-slate-50 transition-all"
              >
                Submit Another Technical Ticket
              </button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16 pt-4 sm:pt-6">
      {/* 1. COMPACT STREAMLINED HEADER */}
      <section className="bg-white py-4 border-b border-slate-200">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-block bg-[#0B1528] text-white font-extrabold text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded-xs font-mono">
                TECHNICAL SUPPORT //
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold uppercase text-slate-900 font-display tracking-tight leading-tight">
                Service Request Intake
              </h1>
            </div>
            <p className="text-xs text-slate-500 max-w-md leading-normal font-mono">
              Direct customer service request intake for MAGNAVOLT ERP dispatch queue.
            </p>
          </div>
        </ScrollReveal>
      </section>

      {/* 2. MAIN 2-COLUMN GRID (Form Ordered First on Desktop & Mobile) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form (8 Cols) - Section-Level Reveal */}
          <ScrollReveal delayMs={0} className="lg:col-span-8 order-1 lg:order-1 flex">
            <div className="w-full bg-white p-6 sm:p-8 rounded-xs border border-slate-200 shadow-xs space-y-6">
              {error && (
                <div className="p-4 rounded-xs bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Section 01: Company & Contact Information */}
                <div className="space-y-3">
                  <h3 className="text-xs font-extrabold uppercase text-slate-900 font-display border-b border-slate-200 pb-2 tracking-wider">
                    01. Company & Contact Information
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                        COMPANY NAME
                      </label>
                      <input
                        type="text"
                        autoFocus
                        placeholder="e.g. Al-Dhahiri Industries"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs font-mono text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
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
                        className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs font-mono text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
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
                        className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs font-mono text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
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
                        className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs font-mono text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 02: Equipment Technical Data */}
                <div className="space-y-3">
                  <h3 className="text-xs font-extrabold uppercase text-slate-900 font-display border-b border-slate-200 pb-2 tracking-wider">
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
                        className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs font-mono text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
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
                        className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs font-mono text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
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
                        className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs font-mono text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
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
                        className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs font-mono text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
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
                        className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs font-mono text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 03: Urgency Level & Attachments */}
                <div className="space-y-3">
                  <h3 className="text-xs font-extrabold uppercase text-slate-900 font-display border-b border-slate-200 pb-2 tracking-wider">
                    03. Urgency Level
                  </h3>

                  <div className="space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setUrgencyLevel('Routine')}
                        className={`p-3 rounded-xs border text-center font-bold text-xs font-mono transition-all ${
                          urgencyLevel === 'Routine'
                            ? 'border-[#0B1528] bg-[#0B1528] text-white shadow-xs'
                            : 'border-slate-300 text-slate-700 hover:border-slate-400 bg-slate-50'
                        }`}
                      >
                        <div className="uppercase">ROUTINE</div>
                        <div className="text-[10px] font-normal opacity-80 pt-0.5">Scheduled Maintenance</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setUrgencyLevel('Priority')}
                        className={`p-3 rounded-xs border text-center font-bold text-xs font-mono transition-all ${
                          urgencyLevel === 'Priority'
                            ? 'border-[#0B1528] bg-[#0B1528] text-white shadow-xs'
                            : 'border-slate-300 text-slate-700 hover:border-slate-400 bg-slate-50'
                        }`}
                      >
                        <div className="uppercase">PRIORITY</div>
                        <div className="text-[10px] font-normal opacity-80 pt-0.5">Priority Inspection</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setUrgencyLevel('Emergency')}
                        className={`p-3 rounded-xs border text-center font-bold text-xs font-mono transition-all ${
                          urgencyLevel === 'Emergency'
                            ? 'border-[#E09C47] bg-[#E09C47] text-slate-950 shadow-xs'
                            : 'border-slate-300 text-slate-700 hover:border-slate-400 bg-slate-50'
                        }`}
                      >
                        <div className="uppercase">EMERGENCY</div>
                        <div className="text-[10px] font-bold text-slate-950 pt-0.5">Urgent Breakdown</div>
                      </button>
                    </div>
                  </div>

                  {/* Fault Media Upload Zone */}
                  <div className="space-y-1.5 pt-1">
                    <label className="block text-xs font-extrabold uppercase text-slate-700">FAULT MEDIA ATTACHMENTS</label>
                    <div className="border border-dashed border-slate-300 rounded-xs p-5 text-center bg-slate-50 hover:bg-slate-100 transition-colors">
                      <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                      <p className="text-xs font-bold text-slate-800">Attach Technical Diagnostics or Images</p>
                      <p className="text-[11px] text-slate-500 font-mono">High-res photos, video clips, or schematic PDFs</p>
                    </div>
                  </div>
                </div>

                {/* Action Button & Legal Note */}
                <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-[#0B1528] hover:bg-slate-800 text-white px-8 py-3.5 rounded-xs font-extrabold text-xs uppercase tracking-widest shadow-xs transition-all disabled:opacity-50 flex items-center justify-center"
                  >
                    {submitting ? (
                      <span className="flex items-center">
                        <Loader2 className="w-4 h-4 mr-2 animate-spin text-[#E09C47]" />
                        LOGGING TICKET IN ERP...
                      </span>
                    ) : (
                      <>
                        LOG SERVICE TICKET IN ERP <ArrowRight className="w-4 h-4 ml-2 text-[#E09C47]" />
                      </>
                    )}
                  </button>

                  <span className="text-[11px] text-slate-500 font-mono">
                    Direct submission to MAGNAVOLT ERP Database
                  </span>
                </div>
              </form>
            </div>
          </ScrollReveal>

          {/* Right Info Sidebar (4 Cols) - Explicit Order 2 for Mobile & Desktop */}
          <ScrollReveal delayMs={80} className="lg:col-span-4 order-2 lg:order-2 flex">
            <div className="w-full space-y-6">
              {/* Card 1: Technical Dispatch Desk */}
              <div className="bg-white p-6 rounded-xs border border-slate-200 shadow-xs space-y-4">
                <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 font-display border-b border-slate-100 pb-2">
                  TECHNICAL DISPATCH DESK
                </h4>
                <div className="space-y-3 text-xs">
                  <div className="flex items-start space-x-3">
                    <Phone className="w-4 h-4 text-[#E09C47] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase block font-bold">OPERATIONS TELEPHONE</span>
                      <a href="tel:+97148889900" className="font-extrabold text-slate-900 text-sm hover:text-[#E09C47] font-mono">
                        +971 4 888 9900
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 pt-2">
                    <Mail className="w-4 h-4 text-[#E09C47] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase block font-bold">SUPPORT EMAIL</span>
                      <a href="mailto:service@magnavolt.ae" className="font-bold text-slate-900 hover:text-[#E09C47] font-mono">
                        service@magnavolt.ae
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Operating Hours */}
              <div className="bg-white p-6 rounded-xs border border-slate-200 shadow-xs space-y-3 text-xs">
                <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 font-display border-b border-slate-100 pb-2">
                  OPERATING HOURS (GST)
                </h4>
                <div className="space-y-2 text-slate-700 font-mono">
                  <div className="flex justify-between border-b border-slate-100 pb-1">
                    <span>Monday - Friday</span>
                    <strong className="text-slate-900">08:00 - 18:00</strong>
                  </div>
                  <div className="flex justify-between border-b border-slate-100 pb-1">
                    <span>Saturday</span>
                    <strong className="text-slate-900">08:00 - 14:00</strong>
                  </div>
                  <div className="flex justify-between text-slate-500 pt-1">
                    <span>Sunday</span>
                    <span>Closed</span>
                  </div>
                </div>
              </div>

              {/* Card 3: Location Map Container */}
              <div className="bg-slate-950 rounded-xs overflow-hidden border border-slate-800 relative h-36 flex items-end p-4">
                <img
                  src="/images/website/request-service/magnavolt-request-location.png"
                  alt="MAGNAVOLT Dubai & Abu Dhabi Operations Location"
                  className="absolute inset-0 w-full h-full object-cover opacity-60"
                />
                <span className="relative z-10 inline-flex items-center text-[10px] font-mono font-bold bg-[#0B1528]/95 px-3 py-1 rounded-xs border border-slate-700 text-white uppercase tracking-wider">
                  <MapPin className="w-3 h-3 text-[#E09C47] mr-1" /> HQ - OUD METHA, DUBAI, UAE
                </span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. STRUCTURED NEUTRAL SERVICE PROCESS BAND */}
      <ScrollReveal>
        <section className="bg-[#0B1528] text-white py-8 border-y border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold text-[#E09C47] uppercase tracking-widest block">
                SERVICE PROTOCOL
              </span>
              <h2 className="text-base font-extrabold uppercase font-display text-white">
                Service Request Workflow
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-900 rounded-xs border border-slate-800 space-y-1">
                <span className="text-xs font-mono font-extrabold text-[#E09C47] block">01 // REQUEST RECEIVED</span>
                <p className="text-[11px] text-slate-400">Service ticket logged directly into MAGNAVOLT ERP database.</p>
              </div>

              <div className="p-4 bg-slate-900 rounded-xs border border-slate-800 space-y-1">
                <span className="text-xs font-mono font-extrabold text-[#E09C47] block">02 // TECHNICAL REVIEW</span>
                <p className="text-[11px] text-slate-400">Service administration reviews machinery symptoms & parts required.</p>
              </div>

              <div className="p-4 bg-slate-900 rounded-xs border border-slate-800 space-y-1">
                <span className="text-xs font-mono font-extrabold text-[#E09C47] block">03 // ENGINEER ASSIGNMENT</span>
                <p className="text-[11px] text-slate-400">Certified field technician assigned to dispatch queue.</p>
              </div>

              <div className="p-4 bg-slate-900 rounded-xs border border-slate-800 space-y-1">
                <span className="text-xs font-mono font-extrabold text-[#E09C47] block">04 // SERVICE COORDINATION</span>
                <p className="text-[11px] text-slate-400">Site visit scheduled directly with facility management team.</p>
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
};
