import React, { useState } from 'react';
import { Wrench, CheckCircle2, AlertCircle, Loader2, Calendar, Phone, Mail, Building, User } from 'lucide-react';
import { publicService, PublicInquiryResult } from '../../services/publicService';

export const PublicRequestService: React.FC = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [equipmentType, setEquipmentType] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [preferredVisitDate, setPreferredVisitDate] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PublicInquiryResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    // Validation
    if (!firstName.trim() || !lastName.trim()) {
      setError('Please provide your first and last name.');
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
    if (!problemDescription.trim()) {
      setError('Please describe your equipment problem or service requirement.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const response = await publicService.submitInquiry({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        companyName: companyName.trim() || undefined,
        equipmentType: equipmentType.trim() || undefined,
        problemDescription: problemDescription.trim(),
        preferredVisitDate: preferredVisitDate ? new Date(preferredVisitDate).toISOString() : undefined,
      });

      setResult(response);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to submit service request. Please check your inputs and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-lg text-center space-y-6">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Submission Confirmed</span>
            <h1 className="text-3xl font-extrabold text-slate-900">Service Request Submitted</h1>
            <p className="text-sm text-slate-600 max-w-lg mx-auto">
              Your service request has been logged into the MAGNAVOLT ERP system. Our technical dispatch team will review your requirement and contact you.
            </p>
          </div>

          {/* Reference Code Card */}
          <div className="p-6 rounded-2xl bg-slate-900 text-white space-y-2 max-w-md mx-auto shadow-md">
            <span className="text-xs text-slate-400 uppercase tracking-wider block">Service Ticket Reference Code</span>
            <div className="text-3xl font-black text-magnavolt-accent font-mono tracking-wider">{result.referenceCode}</div>
            <span className="text-[11px] text-slate-400 block pt-1">Issued: {new Date(result.createdAt).toLocaleString()}</span>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-center gap-4">
            <button
              onClick={() => {
                setResult(null);
                setProblemDescription('');
              }}
              className="px-6 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-all"
            >
              Submit Another Request
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-bold text-magnavolt-accent uppercase tracking-wider">Service Booking Portal</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Request Service Inspection</h1>
        <p className="text-sm text-slate-600">Submit your commercial machinery requirement for technician review & dispatch</p>
      </div>

      {/* Form Container */}
      <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-sm space-y-8">
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Customer & Company Details */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
              1. Customer & Company Information
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center">
                  <User className="w-3.5 h-3.5 mr-1 text-slate-500" /> First Name <span className="text-rose-500 ml-0.5">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rashid"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center">
                  <User className="w-3.5 h-3.5 mr-1 text-slate-500" /> Last Name <span className="text-rose-500 ml-0.5">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Al-Maktoum"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center">
                  <Phone className="w-3.5 h-3.5 mr-1 text-slate-500" /> Contact Phone <span className="text-rose-500 ml-0.5">*</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +971 50 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center">
                  <Mail className="w-3.5 h-3.5 mr-1 text-slate-500" /> Contact Email <span className="text-rose-500 ml-0.5">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. r.maktoum@grandhyattdubai.ae"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center">
                  <Building className="w-3.5 h-3.5 mr-1 text-slate-500" /> Company / Client Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Grand Hyatt Dubai Laundry Operations"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Machinery & Requirement Details */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
              2. Equipment Specs & Requirement
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center">
                  <Wrench className="w-3.5 h-3.5 mr-1 text-slate-500" /> Equipment Type / Brand
                </label>
                <input
                  type="text"
                  placeholder="e.g. Electrolux Washer-Extractor 28kg / Girbau Ironer"
                  value={equipmentType}
                  onChange={(e) => setEquipmentType(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center">
                  <Calendar className="w-3.5 h-3.5 mr-1 text-slate-500" /> Preferred Visit Date
                </label>
                <input
                  type="date"
                  value={preferredVisitDate}
                  onChange={(e) => setPreferredVisitDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Problem Description / Service Requirement <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe symptoms, error codes, water/steam leaks, or required maintenance scope..."
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center px-8 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin text-magnavolt-accent" />
                  Submitting Request...
                </>
              ) : (
                <>
                  <Wrench className="w-4 h-4 mr-2 text-magnavolt-accent" />
                  SUBMIT SERVICE REQUEST
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
