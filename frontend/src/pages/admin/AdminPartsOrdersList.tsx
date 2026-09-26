import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingBag, Eye } from 'lucide-react';
import { SparePartsOrderDto, sparePartsService } from '../../services/sparePartsService';
import { formatUaeDate } from '../../utils/dateUtils';

export const AdminPartsOrdersList: React.FC = () => {
  const [orders, setOrders] = useState<SparePartsOrderDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const st = statusFilter === 'ALL' ? undefined : statusFilter;
      const pt = paymentFilter === 'ALL' ? undefined : paymentFilter;
      const data = await sparePartsService.getAdminOrders(searchTerm || undefined, st, pt);
      setOrders(data);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, statusFilter, paymentFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'New':
        return <span className="bg-blue-100 text-blue-800 text-[10px] font-bold uppercase px-2.5 py-1 rounded border border-blue-200">NEW ORDER</span>;
      case 'Confirmed':
        return <span className="bg-amber-100 text-amber-800 text-[10px] font-bold uppercase px-2.5 py-1 rounded border border-amber-200">CONFIRMED</span>;
      case 'Processing':
        return <span className="bg-purple-100 text-purple-800 text-[10px] font-bold uppercase px-2.5 py-1 rounded border border-purple-200">PROCESSING</span>;
      case 'ReadyToShip':
        return <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold uppercase px-2.5 py-1 rounded border border-indigo-200">READY TO SHIP</span>;
      case 'Shipped':
        return <span className="bg-cyan-100 text-cyan-800 text-[10px] font-bold uppercase px-2.5 py-1 rounded border border-cyan-200">SHIPPED</span>;
      case 'Delivered':
        return <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase px-2.5 py-1 rounded border border-emerald-200">DELIVERED</span>;
      case 'Cancelled':
        return <span className="bg-rose-100 text-rose-800 text-[10px] font-bold uppercase px-2.5 py-1 rounded border border-rose-200">CANCELLED</span>;
      default:
        return <span className="bg-slate-100 text-slate-700 text-[10px] font-bold uppercase px-2.5 py-1 rounded">{status}</span>;
    }
  };

  const getPaymentBadge = (status: string) => {
    switch (status) {
      case 'Paid':
        return <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded">PAID</span>;
      case 'PartiallyPaid':
        return <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded">PARTIAL</span>;
      case 'Pending':
        return <span className="bg-slate-200 text-slate-700 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded">PENDING</span>;
      default:
        return <span className="bg-slate-100 text-slate-700 text-[10px] font-bold uppercase px-2 py-0.5 rounded">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 uppercase font-display tracking-tight flex items-center">
            <ShoppingBag className="w-5 h-5 text-[#E09C47] mr-2" /> SPARE PARTS ORDERS
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage customer requests submitted via the website. Track order statuses, fulfillment, and payment recording.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search order ref, customer, part..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
          >
            <option value="ALL">All Order Statuses</option>
            <option value="New">New</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Processing">Processing</option>
            <option value="ReadyToShip">Ready to Ship</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div>
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="w-full px-3 py-2 rounded border border-slate-300 text-xs focus:ring-2 focus:ring-[#E09C47] focus:outline-none"
          >
            <option value="ALL">All Payment Statuses</option>
            <option value="Pending">Pending Payment</option>
            <option value="PartiallyPaid">Partially Paid</option>
            <option value="Paid">Fully Paid</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-xs text-slate-500">Loading spare parts orders...</div>
        ) : orders.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-600 uppercase">No Spare Parts Orders Found</p>
            <p className="text-[11px] text-slate-400">Orders submitted by website customers will appear here.</p>
          </div>
        ) : (
          <>
            {/* Desktop Operational Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-900 text-white font-extrabold uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Order Ref</th>
                    <th className="py-3.5 px-4">Customer / Company</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Location</th>
                    <th className="py-3.5 px-4 text-right">Total (AED)</th>
                    <th className="py-3.5 px-4">Payment</th>
                    <th className="py-3.5 px-4">Order Status</th>
                    <th className="py-3.5 px-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-mono font-extrabold text-slate-900">{order.orderReference}</td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{order.customerName}</div>
                        <div className="text-[11px] text-slate-500">{order.companyName || 'Commercial Client'}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-500 font-mono">
                        {formatUaeDate(order.createdAt)}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{order.city}</td>
                      <td className="py-3 px-4 text-right font-mono font-extrabold text-slate-900">
                        {order.totalAmount > 0 ? `AED ${order.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : 'Price on Request'}
                      </td>
                      <td className="py-3 px-4">{getPaymentBadge(order.paymentStatus)}</td>
                      <td className="py-3 px-4">{getStatusBadge(order.status)}</td>
                      <td className="py-3 px-4 text-center">
                        <Link
                          to={`/admin/parts-orders/${order.id}`}
                          className="inline-flex items-center bg-[#0B1528] text-white hover:bg-slate-800 px-3 py-1.5 rounded font-extrabold text-[10px] uppercase tracking-wider transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1 text-[#E09C47]" /> VIEW DETAILS
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Purpose-Built Order Cards */}
            <div className="block lg:hidden divide-y divide-slate-100">
              {orders.map((order) => (
                <div key={order.id} className="p-4 bg-white space-y-3">
                  {/* Header Row: Order Ref & Date */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-extrabold text-slate-900 text-sm tracking-tight">
                      {order.orderReference}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">
                      {formatUaeDate(order.createdAt)}
                    </span>
                  </div>

                  {/* Customer & Company & Location */}
                  <div>
                    <div className="font-bold text-slate-900 text-sm">{order.customerName}</div>
                    <div className="text-xs text-slate-500 mt-0.5 flex items-center justify-between">
                      <span>{order.companyName || 'Commercial Client'}</span>
                      <span className="text-slate-600 font-medium">{order.city}</span>
                    </div>
                  </div>

                  {/* Financial Amount & Status Badges */}
                  <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Amount</span>
                      <span className="font-mono font-black text-slate-900 text-base">
                        {order.totalAmount > 0
                          ? `AED ${order.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                          : 'Price on Request'}
                      </span>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <div>{getStatusBadge(order.status)}</div>
                      <div>{getPaymentBadge(order.paymentStatus)}</div>
                    </div>
                  </div>

                  {/* Primary Action Button */}
                  <div>
                    <Link
                      to={`/admin/parts-orders/${order.id}`}
                      className="w-full flex items-center justify-center bg-[#0B1528] text-white hover:bg-slate-800 px-4 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors shadow-xs min-h-[40px]"
                    >
                      <Eye className="w-4 h-4 mr-2 text-[#E09C47]" /> VIEW DETAILS
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
