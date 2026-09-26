import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Truck, CreditCard, MessageCircle, User } from 'lucide-react';
import { SparePartsOrderDetailDto, sparePartsService } from '../../services/sparePartsService';
import { formatUaeDateTime, formatUaeDate } from '../../utils/dateUtils';

export const AdminPartsOrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<SparePartsOrderDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Status update state
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Payment Recording Modal State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [paymentRef, setPaymentRef] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [recordingPayment, setRecordingPayment] = useState(false);

  useEffect(() => {
    if (id) fetchOrderDetail(parseInt(id, 10));
  }, [id]);

  const fetchOrderDetail = async (orderId: number) => {
    setLoading(true);
    try {
      const data = await sparePartsService.getAdminOrderById(orderId);
      setOrder(data);
      setPaymentAmount(data.balanceDue);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Failed to load spare parts order detail.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (!order) return;
    setUpdatingStatus(true);
    try {
      const updated = await sparePartsService.updateOrderStatus(order.id, newStatus);
      setOrder(updated);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to update order status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order || paymentAmount <= 0) return;
    setRecordingPayment(true);
    try {
      const updated = await sparePartsService.recordPayment(order.id, {
        amount: paymentAmount,
        paymentMethod,
        paymentReference: paymentRef.trim() || undefined,
        notes: paymentNotes.trim() || undefined
      });
      setOrder(updated);
      setShowPaymentModal(false);
      setPaymentRef('');
      setPaymentNotes('');
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to record payment.');
    } finally {
      setRecordingPayment(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-xs text-slate-500 font-medium">Loading order details...</div>;
  }

  if (errorMsg || !order) {
    return (
      <div className="bg-white p-8 rounded-xl border border-slate-200 text-center space-y-4">
        <p className="text-xs font-bold text-rose-600">{errorMsg || 'Order not found.'}</p>
        <Link to="/admin/parts-orders" className="text-xs font-bold text-slate-900 underline">
          &larr; Back to Spare Parts Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          to="/admin/parts-orders"
          className="inline-flex items-center text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Spare Parts Orders
        </Link>

        <div className="flex items-center space-x-3">
          {/* Admin Pre-filled WhatsApp Link Action */}
          <a
            href={order.adminWhatsAppNotificationUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-colors shadow-xs"
            title="Pre-fill notification to admin WhatsApp"
          >
            <MessageCircle className="w-4 h-4 mr-1.5" /> NOTIFY ADMIN WHATSAPP
          </a>
        </div>
      </div>

      {/* Main Order Header Banner */}
      <div className="bg-[#0B1528] text-white p-5 sm:p-6 rounded-xl border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="font-mono text-lg sm:text-xl font-extrabold text-[#E09C47]">{order.orderReference}</span>
            <span className="bg-slate-800 text-slate-300 text-[10px] font-bold uppercase px-2.5 py-1 rounded">
              SOURCE: {order.source}
            </span>
          </div>
          <p className="text-xs text-slate-300">
            Created on <strong className="text-white">{formatUaeDateTime(order.createdAt)}</strong>
          </p>
        </div>

        {/* Status Badges */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="bg-slate-900 border border-slate-700 px-3.5 py-2 rounded space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">ORDER STATUS</span>
            <span className="text-xs font-extrabold text-[#E09C47] uppercase">{order.status}</span>
          </div>

          <div className="bg-slate-900 border border-slate-700 px-3.5 py-2 rounded space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">PAYMENT STATUS</span>
            <span className={`text-xs font-extrabold uppercase ${order.paymentStatus === 'Paid' ? 'text-emerald-400' : 'text-amber-400'}`}>
              {order.paymentStatus}
            </span>
          </div>
        </div>
      </div>

      {/* Status Lifecycle Controls */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <h3 className="text-xs font-extrabold uppercase text-slate-900 tracking-wider font-display">
          UPDATE ORDER LIFECYCLE STATUS
        </h3>

        <div className="flex flex-wrap items-center gap-2">
          {['New', 'Confirmed', 'Processing', 'ReadyToShip', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
            <button
              key={st}
              disabled={updatingStatus || order.status === st}
              onClick={() => handleStatusUpdate(st)}
              className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border ${
                order.status === st
                  ? 'bg-[#0B1528] text-white border-[#0B1528] shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
              } disabled:opacity-50 cursor-pointer`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Two Column Layout: Customer & Delivery Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Customer Information Card */}
        <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs space-y-3.5">
          <h3 className="text-xs font-extrabold uppercase text-slate-900 tracking-wider font-display flex items-center border-b border-slate-100 pb-3">
            <User className="w-4 h-4 text-[#E09C47] mr-1.5 shrink-0" /> CUSTOMER INFORMATION
          </h3>

          <div className="space-y-2 text-xs">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-0.5 min-w-0">
              <span className="text-slate-500 shrink-0">Contact Name:</span>
              <span className="font-bold text-slate-900 break-words text-left sm:text-right">{order.customerName}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-0.5 min-w-0">
              <span className="text-slate-500 shrink-0">Company Name:</span>
              <span className="font-bold text-slate-900 break-words text-left sm:text-right">{order.companyName || 'Commercial Client'}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-0.5 min-w-0">
              <span className="text-slate-500 shrink-0">Phone Number:</span>
              <a href={`tel:${order.customerPhone}`} className="font-mono font-bold text-slate-900 hover:text-[#E09C47] text-left sm:text-right">
                {order.customerPhone}
              </a>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-0.5 min-w-0">
              <span className="text-slate-500 shrink-0">Email Address:</span>
              <a href={`mailto:${order.customerEmail}`} className="font-bold text-slate-900 hover:text-[#E09C47] break-all text-left sm:text-right">
                {order.customerEmail}
              </a>
            </div>
          </div>
        </div>

        {/* Delivery Location Card */}
        <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs space-y-3.5">
          <h3 className="text-xs font-extrabold uppercase text-slate-900 tracking-wider font-display flex items-center border-b border-slate-100 pb-3">
            <Truck className="w-4 h-4 text-[#E09C47] mr-1.5 shrink-0" /> DELIVERY LOCATION & SPECS
          </h3>

          <div className="space-y-2 text-xs">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-0.5 min-w-0">
              <span className="text-slate-500 shrink-0">Delivery Address:</span>
              <span className="font-bold text-slate-900 break-words text-left sm:text-right">{order.deliveryAddress}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-0.5 min-w-0">
              <span className="text-slate-500 shrink-0">City / Area:</span>
              <span className="font-bold text-slate-900 break-words text-left sm:text-right">{order.city} {order.deliveryArea ? `(${order.deliveryArea})` : ''}</span>
            </div>
            {order.deliveryNotes && (
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-0.5 min-w-0">
                <span className="text-slate-500 shrink-0">Delivery Notes:</span>
                <span className="font-medium text-slate-800 break-words text-left sm:text-right">{order.deliveryNotes}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Order Line Items Table (Price Snapshot Integrity) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-900 text-white font-extrabold text-xs uppercase font-display flex flex-col sm:flex-row justify-between sm:items-center gap-1.5">
          <span>ORDERED SPARE PARTS ITEMS (COMMERCIAL PRICE SNAPSHOT)</span>
          <span className="text-[10px] text-[#E09C47] font-mono">FIXED HISTORICAL PRICE</span>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 text-slate-800 font-extrabold uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Part Number</th>
                <th className="py-3 px-4">Part Description</th>
                <th className="py-3 px-4 text-center">Quantity</th>
                <th className="py-3 px-4 text-right">Unit Price (AED)</th>
                <th className="py-3 px-4 text-right">Line Total (AED)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">{item.partNumber}</td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{item.partName}</div>
                    {item.technicalSpecifications && (
                      <div className="text-[11px] text-slate-500">Specs: {item.technicalSpecifications}</div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center font-bold font-mono">{item.quantity}</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-800">
                    {item.unitPrice > 0 ? `AED ${item.unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : 'Price on Request'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-extrabold text-slate-900">
                    {item.lineTotal > 0 ? `AED ${item.lineTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : 'Price on Request'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Purpose-Built Cards View */}
        <div className="md:hidden divide-y divide-slate-100 p-3 sm:p-4 space-y-3">
          {order.items.map((item) => (
            <div key={item.id} className="bg-slate-50/70 border border-slate-200/90 rounded-xl p-3.5 space-y-3">
              {/* Header: Part Number + Fixed Price Badge */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-slate-900 text-xs bg-white px-2 py-0.5 rounded border border-slate-200">
                  {item.partNumber}
                </span>
                <span className="text-[10px] text-[#E09C47] font-mono font-bold uppercase tracking-wider">
                  FIXED PRICE
                </span>
              </div>

              {/* Part Name & Technical Specifications */}
              <div>
                <h4 className="font-bold text-slate-900 text-xs leading-snug">{item.partName}</h4>
                {item.technicalSpecifications && (
                  <p className="text-[11px] text-slate-500 mt-0.5 break-words">
                    Specs: <span className="text-slate-700">{item.technicalSpecifications}</span>
                  </p>
                )}
              </div>

              {/* Metric Breakdown Grid */}
              <div className="grid grid-cols-3 gap-2 bg-white rounded-lg p-2.5 border border-slate-200/70 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Quantity</span>
                  <span className="font-mono font-extrabold text-slate-900">{item.quantity}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Unit Price</span>
                  <span className="font-mono font-bold text-slate-800 text-[11px]">
                    {item.unitPrice > 0 ? `AED ${item.unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : 'On Request'}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Line Total</span>
                  <span className="font-mono font-extrabold text-slate-900 text-[11px]">
                    {item.lineTotal > 0 ? `AED ${item.lineTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : 'On Request'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Financial Summary & Administrative Payment Recording */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Payment History Table (7 Cols) */}
        <div className="md:col-span-7 bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
            <h3 className="text-xs font-extrabold uppercase text-slate-900 tracking-wider font-display flex items-center">
              <CreditCard className="w-4 h-4 text-[#E09C47] mr-1.5 shrink-0" /> RECORDED PAYMENT HISTORY
            </h3>

            {order.balanceDue > 0 && (
              <button
                onClick={() => setShowPaymentModal(true)}
                className="bg-[#0B1528] hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-colors shadow-xs cursor-pointer self-start sm:self-auto"
              >
                + RECORD PAYMENT
              </button>
            )}
          </div>

          {order.payments.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center italic">No administrative payments recorded yet.</p>
          ) : (
            <>
              {/* Desktop Payments Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-50 text-slate-800 font-extrabold uppercase text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3">Date</th>
                      <th className="py-2 px-3">Method</th>
                      <th className="py-2 px-3">Reference</th>
                      <th className="py-2 px-3 text-right">Amount (AED)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {order.payments.map((pmt) => (
                      <tr key={pmt.id}>
                        <td className="py-2 px-3 text-slate-600 font-mono">{formatUaeDate(pmt.paymentDate)}</td>
                        <td className="py-2 px-3 font-bold text-slate-800">{pmt.paymentMethod}</td>
                        <td className="py-2 px-3 font-mono text-slate-500">{pmt.paymentReference || '-'}</td>
                        <td className="py-2 px-3 text-right font-mono font-extrabold text-slate-900">
                          AED {pmt.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Payments Cards */}
              <div className="md:hidden space-y-2.5">
                {order.payments.map((pmt) => (
                  <div key={pmt.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-slate-600 text-[11px] font-medium">
                        {formatUaeDate(pmt.paymentDate)}
                      </span>
                      <span className="font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px]">
                        {pmt.paymentMethod}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 font-mono">
                      <span className="text-slate-500 text-[11px]">
                        Ref: <span className="text-slate-700">{pmt.paymentReference || '—'}</span>
                      </span>
                      <span className="font-extrabold text-slate-900">
                        AED {pmt.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Financial Breakdown Card (5 Cols) */}
        <div className="md:col-span-5 bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <h3 className="text-xs font-extrabold uppercase text-slate-900 tracking-wider font-display border-b border-slate-100 pb-3">
            FINANCIAL SUMMARY (AED)
          </h3>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span className="font-mono font-bold">AED {order.subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Discount:</span>
              <span className="font-mono font-bold">AED {order.discountAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-slate-900 border-t border-slate-100 pt-2.5">
              <span>Total Order Amount:</span>
              <span className="font-mono text-[#E09C47] text-base">AED {order.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-xs text-emerald-700 font-bold">
              <span>Amount Received:</span>
              <span className="font-mono">AED {order.amountReceived.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-xs text-rose-700 font-extrabold border-t border-slate-100 pt-2.5">
              <span>Balance Due:</span>
              <span className="font-mono text-sm">AED {order.balanceDue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Administrative Record Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full border border-slate-300 overflow-hidden p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-extrabold uppercase font-display text-slate-900">RECORD ADMINISTRATIVE PAYMENT</h3>
              <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-slate-700 font-bold">✕</button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold uppercase text-slate-700 mb-1">PAYMENT AMOUNT (AED)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded border border-slate-300 font-mono font-bold focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold uppercase text-slate-700 mb-1">PAYMENT METHOD</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                >
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>

              <div>
                <label className="block font-bold uppercase text-slate-700 mb-1">PAYMENT REFERENCE / CHEQUE #</label>
                <input
                  type="text"
                  placeholder="e.g. TRF-998231 / CHQ-1002"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold uppercase text-slate-700 mb-1">NOTES</label>
                <textarea
                  rows={2}
                  placeholder="Administrative remittance notes..."
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 rounded border border-slate-300 font-bold text-slate-700 hover:bg-slate-100"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={recordingPayment}
                  className="bg-[#0B1528] text-white px-5 py-2 rounded font-extrabold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-50"
                >
                  {recordingPayment ? 'RECORDING...' : 'SAVE PAYMENT'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
