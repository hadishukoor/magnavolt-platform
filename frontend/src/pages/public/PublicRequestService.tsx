import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Loader2, Phone, Mail, Upload, MapPin, ArrowRight } from 'lucide-react';
import { publicService, PublicInquiryResult } from '../../services/publicService';
import { useCompany } from '../../hooks/useCompany';

export const PublicRequestService: React.FC = () => {
  const { displayPhone, telPhone, whatsAppUrl } = useCompany();
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  
  const [serviceRequired, setServiceRequired] = useState('Equipment Repair');
  const [equipmentType, setEquipmentType] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  
  const [serviceLocation, setServiceLocation] = useState('');
  const [city, setCity] = useState('Dubai');
  const [areaZone, setAreaZone] = useState('');
  const [mapUrl, setMapUrl] = useState('');
  const [faultDescription, setFaultDescription] = useState('');
  const [preferredVisitDate, setPreferredVisitDate] = useState('');
  const [urgencyLevel, setUrgencyLevel] = useState<'Routine' | 'Priority' | 'Emergency'>('Routine');

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PublicInquiryResult | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);

    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    const validFiles: File[] = [];

    for (const f of files) {
      if (selectedFiles.length + validFiles.length >= 3) {
        setError('Maximum 3 attachments allowed per service request.');
        break;
      }
      if (f.size > 10 * 1024 * 1024) {
        setError(`File '${f.name}' exceeds the 10 MB size limit.`);
        continue;
      }
      if (!allowed.includes(f.type) && !f.name.match(/\.(jpg|jpeg|png|pdf)$/i)) {
        setError(`File '${f.name}' is not an allowed type. Only JPG, PNG, and PDF files are accepted.`);
        continue;
      }
      validFiles.push(f);
    }

    if (validFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...validFiles].slice(0, 3));
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!fullName.trim()) {
      setError('Please provide your full name.');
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
      setError('Please describe what you need help with.');
      return;
    }

    setError(null);
    setSubmitting(true);

    // Split full name into First / Last Name for customer record
    const parts = fullName.trim().split(' ');
    const firstName = parts[0] || 'Customer';
    const lastName = parts.slice(1).join(' ') || 'Representative';

    const locationText = serviceLocation.trim()
      ? `[Location: ${serviceLocation.trim()}${city ? `, ${city}` : ''}${areaZone ? ` (${areaZone.trim()})` : ''}] `
      : '';
    const brandModelText = `${brand ? `[Brand: ${brand.trim()}] ` : ''}${model ? `[Model: ${model.trim()}] ` : ''}${serialNumber ? `[Serial: ${serialNumber.trim()}] ` : ''}`;
    const serviceTypeText = `[Service: ${serviceRequired}] `;

    const combinedProblemDescription = `${serviceTypeText}${locationText}${brandModelText}[Urgency: ${urgencyLevel}] ${faultDescription.trim()}`;

    const urgencyNum = urgencyLevel === 'Emergency' ? 3 : urgencyLevel === 'Priority' ? 2 : 1;

    try {
      const response = await publicService.submitInquiry({
        firstName,
        lastName,
        phone: phone.trim(),
        email: email.trim(),
        companyName: companyName.trim() || undefined,
        equipmentType: equipmentType.trim() || undefined,
        serviceAddress: serviceLocation.trim() || undefined,
        locationArea: areaZone.trim() || city,
        mapUrl: mapUrl.trim() || undefined,
        problemDescription: combinedProblemDescription,
        preferredVisitDate: preferredVisitDate ? preferredVisitDate : undefined,
        urgency: urgencyNum,
        attachments: selectedFiles.length > 0 ? selectedFiles : undefined,
      });

      setResult(response);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to submit service request. Please check your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white p-8 sm:p-12 rounded-xs border border-slate-200 shadow-xs text-center space-y-6">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-xs border border-emerald-200 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-mono font-bold text-emerald-600 uppercase tracking-widest block">
              SERVICE REQUEST RECEIVED //
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 uppercase font-display tracking-tight">
              Service Request Submitted
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
              Thank you. Your service request has been received by MAGNAVOLT Technical Services. Our team will review your request details and contact you to coordinate the next steps.
            </p>
          </div>

          <div className="p-6 rounded-xs bg-[#0B1528] text-white space-y-2 max-w-md mx-auto border border-slate-800 shadow-xs">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Service Request Reference Code</span>
            <div className="text-3xl font-extrabold text-[#E09C47] font-mono tracking-wider">{result.referenceCode}</div>
            <span className="text-[10px] text-slate-400 block pt-1">Please keep this reference number for future communication.</span>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-center">
            <button
              onClick={() => {
                setResult(null);
                setFaultDescription('');
              }}
              className="px-6 py-3 rounded-xs border border-slate-300 text-slate-800 font-extrabold text-xs uppercase tracking-wider hover:bg-slate-50 transition-all"
            >
              Submit Another Service Request
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16 pt-4 sm:pt-6">
      {/* 1. STREAMLINED CLIENT-FRIENDLY HEADER */}
      <section className="bg-white py-4 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-2.5 text-xs font-mono font-bold uppercase tracking-widest text-[#E09C47] border-l-2 border-[#E09C47] pl-3 py-0.5">
              <span>TECHNICAL SUPPORT //</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold uppercase text-slate-900 font-display tracking-tight leading-tight">
              Service Request
            </h1>
          </div>
          <p className="text-xs text-slate-600 max-w-md leading-normal font-normal">
            Tell us about your equipment and the service you need. Our team will review your request and contact you to arrange the next step.
          </p>
        </div>
      </section>

      {/* 2. MAIN 2-COLUMN INTAKE GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Customer Form (8 Cols) */}
          <div className="lg:col-span-8 order-1 lg:order-1 bg-white p-6 sm:p-8 rounded-xs border border-slate-200 shadow-xs space-y-6">
            {displayPhone && telPhone && (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center space-x-2 text-slate-700">
                  <Phone className="w-4 h-4 text-[#E09C47] shrink-0" />
                  <span>Prefer immediate contact with technical support?</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={`tel:${telPhone}`}
                    aria-label={`Call MAGNAVOLT directly at ${displayPhone}`}
                    className="inline-flex items-center justify-center bg-[#0B1528] hover:bg-slate-800 text-white font-extrabold font-mono text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-md border border-slate-700 transition-colors"
                  >
                    <span>CALL ({displayPhone})</span>
                  </a>

                  {whatsAppUrl && (
                    <a
                      href={whatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Chat on WhatsApp"
                      className="inline-flex items-center justify-center bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold font-mono text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-md transition-colors"
                    >
                      <span>WHATSAPP</span>
                    </a>
                  )}
                </div>
              </div>
            )}

            {error && (
              <div className="p-4 rounded-xs bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Section 01: YOUR INFORMATION */}
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase text-slate-900 font-display border-b border-slate-200 pb-2 tracking-wider">
                  01. Your Information
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      FULL NAME <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      placeholder="e.g. Johnathan Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      COMPANY NAME <span className="text-slate-400 font-normal">(OPTIONAL)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Al-Dhahiri Commercial Laundry"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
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
                      className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      EMAIL ADDRESS <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="name@company.ae"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 02: SERVICE & EQUIPMENT */}
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase text-slate-900 font-display border-b border-slate-200 pb-2 tracking-wider">
                  02. Service & Equipment
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      SERVICE REQUIRED <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={serviceRequired}
                      onChange={(e) => setServiceRequired(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    >
                      <option value="Equipment Repair">Equipment Repair</option>
                      <option value="Preventive Maintenance">Preventive Maintenance</option>
                      <option value="Technical Inspection">Technical Inspection</option>
                      <option value="Emergency Service">Emergency Breakdown Service</option>
                      <option value="Spare Parts Support">Spare Parts Support</option>
                      <option value="Other">Other Technical Requirement</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      EQUIPMENT TYPE <span className="text-slate-400 font-normal">(OPTIONAL)</span>
                    </label>
                    <select
                      value={equipmentType}
                      onChange={(e) => setEquipmentType(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    >
                      <option value="">Select Equipment Type (Optional)</option>
                      <option value="Commercial Washer-Extractor">Commercial Washer-Extractor</option>
                      <option value="Flatwork Ironer / Finisher">Flatwork Ironer / Finisher</option>
                      <option value="Tumble Dryer">Industrial Tumble Dryer</option>
                      <option value="Kitchen Equipment">Commercial Kitchen Equipment</option>
                      <option value="Other Equipment">Other Machinery</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      BRAND / MANUFACTURER <span className="text-slate-400 font-normal">(OPTIONAL)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Electrolux, Girbau, Primus"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      MODEL / CAPACITY <span className="text-slate-400 font-normal">(OPTIONAL)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. WX-628 / 28kg"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      SERIAL NUMBER <span className="text-slate-400 font-normal">(OPTIONAL — CAN BE COLLECTED LATER)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Serial number identifier if known"
                      value={serialNumber}
                      onChange={(e) => setSerialNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 03: TELL US ABOUT THE ISSUE */}
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase text-slate-900 font-display border-b border-slate-200 pb-2 tracking-wider">
                  03. Tell Us About the Issue
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      SERVICE LOCATION / SITE ADDRESS <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Building name, street address, or facility bay"
                      value={serviceLocation}
                      onChange={(e) => setServiceLocation(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      EMIRATE / CITY
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    >
                      <option value="Dubai">Dubai</option>
                      <option value="Abu Dhabi">Abu Dhabi</option>
                      <option value="Sharjah">Sharjah</option>
                      <option value="Ajman">Ajman</option>
                      <option value="Ras Al Khaimah">Ras Al Khaimah</option>
                      <option value="Fujairah">Fujairah</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      AREA / ZONE <span className="text-slate-400 font-normal">(OPTIONAL)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Oud Metha / Jebel Ali"
                      value={areaZone}
                      onChange={(e) => setAreaZone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      GOOGLE MAPS LINK / LOCATION URL <span className="text-slate-400 font-normal">(OPTIONAL)</span>
                    </label>
                    <input
                      type="url"
                      placeholder="e.g. https://maps.app.goo.gl/..."
                      value={mapUrl}
                      onChange={(e) => setMapUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      PREFERRED VISIT DATE <span className="text-slate-400 font-normal">(OPTIONAL)</span>
                    </label>
                    <input
                      type="date"
                      value={preferredVisitDate}
                      onChange={(e) => setPreferredVisitDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold uppercase text-slate-700 mb-1">
                      WHAT DO YOU NEED HELP WITH? <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder="Please briefly describe the problem, equipment issue, maintenance requirement, or service you need."
                      value={faultDescription}
                      onChange={(e) => setFaultDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xs border border-slate-300 text-xs text-slate-900 focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Urgency Selector */}
                <div className="space-y-2 pt-2">
                  <label className="block text-xs font-extrabold uppercase text-slate-700">SERVICE URGENCY</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setUrgencyLevel('Routine')}
                      className={`p-3 rounded-xs border text-center font-bold text-xs transition-all ${
                        urgencyLevel === 'Routine'
                          ? 'border-[#0B1528] bg-[#0B1528] text-white shadow-xs'
                          : 'border-slate-300 text-slate-700 hover:border-slate-400 bg-slate-50'
                      }`}
                    >
                      <div className="uppercase">ROUTINE</div>
                      <div className="text-[10px] font-normal opacity-80 pt-0.5">Scheduled service or maintenance</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setUrgencyLevel('Priority')}
                      className={`p-3 rounded-xs border text-center font-bold text-xs transition-all ${
                        urgencyLevel === 'Priority'
                          ? 'border-[#0B1528] bg-[#0B1528] text-white shadow-xs'
                          : 'border-slate-300 text-slate-700 hover:border-slate-400 bg-slate-50'
                      }`}
                    >
                      <div className="uppercase">PRIORITY</div>
                      <div className="text-[10px] font-normal opacity-80 pt-0.5">Service needed soon</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setUrgencyLevel('Emergency')}
                      className={`p-3 rounded-xs border text-center font-bold text-xs transition-all ${
                        urgencyLevel === 'Emergency'
                          ? 'border-[#E09C47] bg-[#E09C47] text-white shadow-xs'
                          : 'border-slate-300 text-slate-700 hover:border-slate-400 bg-slate-50'
                      }`}
                    >
                      <div className="uppercase">EMERGENCY</div>
                      <div className="text-[10px] font-normal opacity-80 pt-0.5">Equipment breakdown requiring urgent attention</div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Section 04: SUPPORTING INFORMATION */}
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase text-slate-900 font-display border-b border-slate-200 pb-2 tracking-wider">
                  04. Supporting Information
                </h3>

                <div className="space-y-2">
                  <label className="block text-xs font-extrabold uppercase text-slate-700">
                    PHOTOS OR DOCUMENTS <span className="text-slate-400 font-normal">(OPTIONAL — MAX 3 FILES, 10MB EACH)</span>
                  </label>
                  
                  <label className="border border-dashed border-slate-300 rounded-xs p-5 text-center bg-slate-50 hover:bg-slate-100 transition-colors block cursor-pointer">
                    <input
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                    <p className="text-xs font-bold text-slate-800">Click to Select Photos or Documents</p>
                    <p className="text-[11px] text-slate-500">Supports JPG, PNG, and PDF documents (Max 10 MB per file)</p>
                  </label>

                  {selectedFiles.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[10px] font-mono font-bold text-slate-500 uppercase block">Selected Attachments ({selectedFiles.length}/3):</span>
                      <div className="space-y-1">
                        {selectedFiles.map((file, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 bg-slate-100 rounded-xs text-xs font-mono text-slate-800">
                            <span className="truncate max-w-xs">{file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)</span>
                            <button
                              type="button"
                              onClick={() => removeFile(idx)}
                              className="text-rose-600 font-bold hover:underline ml-2"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Button & Note */}
              <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#0B1528] hover:bg-slate-800 active:scale-[0.98] text-white px-8 py-3.5 rounded-md font-extrabold text-xs uppercase tracking-widest shadow-sm transition-all disabled:opacity-50 flex items-center justify-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-700"
                >
                  {submitting ? (
                    <span className="flex items-center">
                      <Loader2 className="w-4 h-4 mr-2 animate-spin text-[#E09C47]" />
                      SUBMITTING SERVICE REQUEST...
                    </span>
                  ) : (
                    <>
                      SUBMIT SERVICE REQUEST <ArrowRight className="w-4 h-4 ml-2 text-[#E09C47]" />
                    </>
                  )}
                </button>

                <span className="text-[11px] text-slate-500">
                  Your request will be reviewed by our technical support team.
                </span>
              </div>
            </form>
          </div>

          {/* Right Info Sidebar (4 Cols) */}
          <div className="lg:col-span-4 order-2 lg:order-2 space-y-6">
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
                    {displayPhone && telPhone ? (
                      <a href={`tel:${telPhone}`} className="font-extrabold text-slate-900 text-sm hover:text-[#E09C47] font-mono">
                        {displayPhone}
                      </a>
                    ) : (
                      <span className="font-extrabold text-slate-900 text-sm font-mono">+971 55 962 0032</span>
                    )}
                  </div>
                </div>

                <div className="flex items-start space-x-3 pt-2">
                  <Mail className="w-4 h-4 text-[#E09C47] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase block font-bold">SUPPORT EMAIL</span>
                    <a href="mailto:admin@magnavoltuae.com" className="font-bold text-slate-900 hover:text-[#E09C47] font-mono">
                      admin@magnavoltuae.com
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

            {/* Card 3: Location Container */}
            <div className="bg-slate-950 rounded-xs overflow-hidden border border-slate-800 relative h-36 flex items-end p-4">
              <img
                src="/images/website/request-service/magnavolt-request-location.png"
                alt="MAGNAVOLT Operations Center Location"
                className="absolute inset-0 w-full h-full object-cover opacity-60"
              />
              <span className="relative z-10 inline-flex items-center text-[10px] font-mono font-bold bg-[#0B1528]/95 px-3 py-1 rounded-xs border border-slate-700 text-white uppercase tracking-wider">
                <MapPin className="w-3 h-3 text-[#E09C47] mr-1" /> HQ - OUD METHA, DUBAI, UAE
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. STRUCTURED SERVICE PROCESS BAND */}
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
              <p className="text-[11px] text-slate-400">Service request recorded and assigned to technical review desk.</p>
            </div>

            <div className="p-4 bg-slate-900 rounded-xs border border-slate-800 space-y-1">
              <span className="text-xs font-mono font-extrabold text-[#E09C47] block">02 // TECHNICAL REVIEW</span>
              <p className="text-[11px] text-slate-400">Technical administration reviews equipment details & scope.</p>
            </div>

            <div className="p-4 bg-slate-900 rounded-xs border border-slate-800 space-y-1">
              <span className="text-xs font-mono font-extrabold text-[#E09C47] block">03 // ENGINEER ASSIGNMENT</span>
              <p className="text-[11px] text-slate-400">Field engineer assigned to dispatch queue.</p>
            </div>

            <div className="p-4 bg-slate-900 rounded-xs border border-slate-800 space-y-1">
              <span className="text-xs font-mono font-extrabold text-[#E09C47] block">04 // SERVICE COORDINATION</span>
              <p className="text-[11px] text-slate-400">Site visit scheduled directly with client management team.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
