import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle2, ShoppingBag, Loader2, Truck } from 'lucide-react';
import { PartPublicDto, sparePartsService, PublicPartsOrderResultDto } from '../../services/sparePartsService';
import { useCompany } from '../../hooks/useCompany';

interface Props {
  part: PartPublicDto;
  onClose: () => void;
}

export const PublicPartOrderModal: React.FC<Props> = ({ part, onClose }) => {
  const { displayPhone, telPhone } = useCompany();
  const [quantity, setQuantity] = useState(1);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [city, setCity] = useState('Dubai');
  const [deliveryArea, setDeliveryArea] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [technicalSpecs, setTechnicalSpecs] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [orderResult, setOrderResult] = useState<PublicPartsOrderResultDto | null>(null);

  const unitPrice = part.defaultSellingPrice > 0 ? part.defaultSellingPrice : 0;
  const subtotal = unitPrice * quantity;

  // Background body scroll lock on mount, restore on unmount
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  // Keyboard listener for Escape key close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !phone.trim() || !email.trim() || !deliveryAddress.trim()) {
      setErrorMsg('Please fill out all required customer and delivery fields.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const result = await sparePartsService.submitPublicOrder({
        partId: part.id,
        quantity,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        companyName: companyName.trim() || undefined,
        phone: phone.trim(),
        email: email.trim(),
        deliveryAddress: deliveryAddress.trim(),
        city: city.trim(),
        deliveryArea: deliveryArea.trim() || undefined,
        deliveryNotes: deliveryNotes.trim() || undefined,
        technicalSpecifications: technicalSpecs.trim() || undefined
      });

      setOrderResult(result);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Failed to submit spare parts order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full border border-slate-300 overflow-hidden flex flex-col max-h-[calc(100vh-1.5rem)] sm:max-h-[calc(100vh-3rem)]">
        {/* Fixed Header */}
        <div className="bg-[#0B1528] text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center space-x-3">
            <ShoppingBag className="w-5 h-5 text-[#E09C47]" />
            <h3 className="text-sm sm:text-base font-extrabold uppercase font-display tracking-tight">
              {orderResult ? 'ORDER CONFIRMATION RECEIPT' : 'REQUEST / ORDER SPARE PART'}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Modal Content */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8">
          {orderResult ? (
            /* SUCCESS RECEIPT SCREEN */
            <div className="space-y-6 text-center">
              <div className="p-4 bg-emerald-50 rounded-full w-16 h-16 mx-auto flex items-center justify-center border border-emerald-200 text-emerald-600">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <span className="inline-block bg-slate-100 text-slate-800 font-extrabold text-[10px] uppercase tracking-widest px-3 py-1 rounded">
                  STATUS: NEW ORDER RECEIVED
                </span>
                <h2 className="text-2xl font-extrabold uppercase text-slate-900 font-display">
                  ORDER RECEIVED
                </h2>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Thank you. Your spare parts request has been received successfully.
                </p>
              </div>

              {/* Receipt Summary Card */}
              <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 text-left space-y-4 max-w-lg mx-auto text-xs">
                <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                  <span className="text-slate-500 font-bold uppercase">Order Reference:</span>
                  <span className="font-mono font-extrabold text-slate-900 text-sm">{orderResult.orderReference}</span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Part Name:</span>
                    <span className="font-bold text-slate-900">{orderResult.partName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Part Number:</span>
                    <span className="font-mono font-bold text-slate-800">{orderResult.partNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Quantity:</span>
                    <span className="font-bold text-slate-900">{orderResult.quantity} unit(s)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Total Price:</span>
                    <span className="font-bold text-[#E09C47] text-sm">
                      {orderResult.totalAmount > 0 ? `AED ${orderResult.totalAmount.toLocaleString()}` : 'Price on Request'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Customer:</span>
                    <span className="font-semibold text-slate-800">{orderResult.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Delivery Location:</span>
                    <span className="font-semibold text-slate-800">{orderResult.deliveryAddress}, {orderResult.city}</span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 italic max-w-md mx-auto">
                Our service administration desk will review your order details and contact you regarding order confirmation, payment instructions, and scheduled dispatch.
              </p>

              <div>
                <button
                  onClick={onClose}
                  className="bg-[#0B1528] hover:bg-slate-800 text-white px-8 py-3.5 rounded font-extrabold text-xs uppercase tracking-widest shadow"
                >
                  CLOSE WINDOW
                </button>
              </div>
            </div>
          ) : (
            /* ORDER SUBMISSION FORM */
            <form onSubmit={handleSubmit} className="space-y-6">
              {errorMsg && (
                <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-lg">
                  {errorMsg}
                </div>
              )}

              {/* Part Summary Box with Image Preview */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                  {/* Product Image Area */}
                  <div className="w-20 h-20 bg-slate-900 rounded-lg overflow-hidden border border-slate-300 flex-shrink-0 flex items-center justify-center p-1">
                    <img
                      src={part.imageUrl || '/images/website/parts/generic-technical-part.svg'}
                      alt={part.partName}
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-[#E09C47] uppercase font-extrabold block">{part.partNumber}</span>
                    <h4 className="text-sm font-extrabold text-slate-900 uppercase font-display">{part.partName}</h4>
                    <span className="text-[11px] text-slate-500 font-bold uppercase">{part.category}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-4 bg-white p-3 rounded border border-slate-200 self-stretch sm:self-auto justify-between sm:justify-start">
                  <label className="text-xs font-extrabold uppercase text-slate-700">QTY:</label>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 font-bold text-slate-800 flex items-center justify-center text-sm"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-bold text-sm text-slate-900 font-mono">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-7 h-7 rounded bg-slate-100 hover:bg-slate-200 font-bold text-slate-800 flex items-center justify-center text-sm"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Customer Details Form */}
              <div className="space-y-4">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 font-display border-b border-slate-200 pb-2">
                  1. CUSTOMER INFORMATION
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      FIRST NAME <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      placeholder="Johnathan"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      LAST NAME <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Doe"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      COMPANY NAME
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Grand Hyatt Dubai"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      PHONE NUMBER <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+971 -- --- ----"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      EMAIL ADDRESS <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="j.doe@company.ae"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Delivery Information */}
              <div className="space-y-4">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 font-display border-b border-slate-200 pb-2 flex items-center">
                  <Truck className="w-4 h-4 text-[#E09C47] mr-1.5" /> 2. DELIVERY LOCATION
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      DELIVERY ADDRESS / SITE <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Building name, street address, or bay number"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      CITY
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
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
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      AREA / ZONE
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Oud Metha / Jebel Ali"
                      value={deliveryArea}
                      onChange={(e) => setDeliveryArea(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      DELIVERY INSTRUCTIONS / SITE ACCESS NOTES
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Gate 3 delivery entrance, ask for Laundry Manager"
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                      OPTIONAL EQUIPMENT / TECHNICAL SPECIFICATIONS
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. For Electrolux Washer-Extractor WX-628 Model"
                      value={technicalSpecs}
                      onChange={(e) => setTechnicalSpecs(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* ORDER SUMMARY */}
              <div className="bg-[#0B1528] text-white p-5 rounded-xl space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#E09C47] font-display">
                  ORDER SUMMARY
                </h4>
                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span>Selected Part:</span>
                    <span className="font-bold text-white">{part.partName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Part Number:</span>
                    <span className="font-mono text-slate-400">{part.partNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Quantity:</span>
                    <span className="font-bold text-white">{quantity}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-800 pt-2 text-sm">
                    <span className="font-bold text-white uppercase">Est. Total Amount:</span>
                    <span className="font-extrabold text-[#E09C47] font-mono">
                      {subtotal > 0 ? `AED ${subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : 'Price on Request'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons & Phone Alternative */}
              <div className="pt-2 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  {displayPhone && telPhone ? (
                    <span className="text-[11px] text-slate-500 font-mono">
                      Need urgent phone order?{' '}
                      <a href={`tel:${telPhone}`} className="font-bold text-[#E09C47] hover:underline">
                        Call {displayPhone}
                      </a>
                    </span>
                  ) : (
                    <span />
                  )}

                  <div className="flex items-center space-x-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-3 rounded border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      CANCEL
                    </button>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="bg-[#0B1528] hover:bg-slate-800 text-white px-7 py-3 rounded font-extrabold text-xs uppercase tracking-widest shadow transition-all disabled:opacity-50"
                    >
                      {submitting ? (
                        <span className="flex items-center">
                          <Loader2 className="w-4 h-4 mr-2 animate-spin text-[#E09C47]" />
                          SUBMITTING ORDER...
                        </span>
                      ) : (
                        'SUBMIT ORDER'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
