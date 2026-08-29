import React, { useState } from 'react';
import { SoaTransaction } from '../../types/financial.types';
import {
  ChevronDown,
  ChevronRight,
  FileText,
  CheckCircle,
  Receipt,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface SoaLedgerTableProps {
  transactions: SoaTransaction[];
  openingBalance: number;
  openingDate: string;
}

export function SoaLedgerTable({ transactions, openingBalance, openingDate }: SoaLedgerTableProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getTransactionBadge = (type: string) => {
    switch (type) {
      case 'Invoice':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-800 border border-slate-200">
            <Receipt className="w-3 h-3 text-slate-600" />
            <span>Tax Invoice</span>
          </span>
        );
      case 'Payment':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-800 border border-slate-200">
            <CheckCircle className="w-3 h-3 text-emerald-600" />
            <span>Payment</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            {type}
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-900 text-white uppercase text-[10px] tracking-wider font-bold">
              <th className="py-3 px-3 w-8"></th>
              <th className="py-3 px-3">Date</th>
              <th className="py-3 px-3">Type</th>
              <th className="py-3 px-3">Reference #</th>
              <th className="py-3 px-4">Description / Scope</th>
              <th className="py-3 px-3 text-right">Debit (AED)</th>
              <th className="py-3 px-3 text-right">Credit (AED)</th>
              <th className="py-3 px-4 text-right">Running Balance (AED)</th>
              <th className="py-3 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {/* Forwarded Opening Balance Row */}
            <tr className="bg-slate-50/80 font-medium">
              <td className="py-2.5 px-3"></td>
              <td className="py-2.5 px-3 text-slate-600">{openingDate.slice(0, 10)}</td>
              <td className="py-2.5 px-3">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-slate-200 text-slate-800">
                  Opening Balance
                </span>
              </td>
              <td className="py-2.5 px-3 font-mono font-bold text-slate-700">OB-FORWARD</td>
              <td className="py-2.5 px-4 text-slate-500 italic">Opening Forwarded Account Baseline Balance</td>
              <td className="py-2.5 px-3 text-right text-slate-400 font-mono">-</td>
              <td className="py-2.5 px-3 text-right text-slate-400 font-mono">-</td>
              <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                AED {openingBalance.toFixed(2)}
              </td>
              <td className="py-2.5 px-3 text-center text-slate-400 text-[10px]">Baseline</td>
            </tr>

            {transactions.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-slate-400">
                  No period transactions recorded in the selected date range.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => {
                const isExpanded = expandedId === tx.id;
                return (
                  <React.Fragment key={`${tx.transactionType}-${tx.id}`}>
                    <tr
                      onClick={() => toggleExpand(tx.id)}
                      className={`cursor-pointer transition-colors ${
                        isExpanded ? 'bg-slate-50' : 'hover:bg-slate-50/60'
                      }`}
                    >
                      <td className="py-3 px-3 text-slate-400">
                        {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-700 whitespace-nowrap">
                        {tx.transactionDate ? tx.transactionDate.slice(0, 10) : '-'}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">{getTransactionBadge(tx.transactionType)}</td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {tx.transactionType === 'Invoice' ? (
                          <Link
                            to={`/admin/invoices/${tx.sourceDocumentId}`}
                            onClick={(e) => e.stopPropagation()}
                            className="text-slate-900 hover:text-brand-orange hover:underline flex items-center space-x-1"
                          >
                            <span>{tx.referenceNumber}</span>
                            <FileText className="w-3 h-3 text-slate-400" />
                          </Link>
                        ) : (
                          tx.referenceNumber
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-700 max-w-xs truncate">
                        <span className="font-medium text-slate-800">{tx.description}</span>
                        {tx.jobReference && (
                          <span className="ml-1.5 text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">
                            {tx.jobReference}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                        {tx.debitAmountAed !== undefined && tx.debitAmountAed !== null ? (
                          <span>AED {tx.debitAmountAed.toFixed(2)}</span>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                        {tx.creditAmountAed !== undefined && tx.creditAmountAed !== null ? (
                          <span>AED {tx.creditAmountAed.toFixed(2)}</span>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                        AED {tx.runningBalanceAed.toFixed(2)}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          {tx.status}
                        </span>
                      </td>
                    </tr>

                    {/* Expandable Transaction Sub-Card */}
                    {isExpanded && (
                      <tr className="bg-slate-50/80">
                        <td colSpan={9} className="py-3 px-8 text-xs border-y border-slate-200">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-1">
                            <div>
                              <div className="text-[10px] font-bold text-slate-500 uppercase">Document Ref</div>
                              <div className="font-semibold text-slate-800 font-mono">{tx.referenceNumber}</div>
                            </div>
                            {tx.jobReference && (
                              <div>
                                <div className="text-[10px] font-bold text-slate-500 uppercase">Service Job</div>
                                <div className="font-semibold text-slate-800 font-mono">{tx.jobReference}</div>
                              </div>
                            )}
                            {tx.quotationReference && (
                              <div>
                                <div className="text-[10px] font-bold text-slate-500 uppercase">Quotation</div>
                                <div className="font-semibold text-slate-700 font-mono">{tx.quotationReference}</div>
                              </div>
                            )}
                            {tx.equipmentSummary && (
                              <div>
                                <div className="text-[10px] font-bold text-slate-500 uppercase">Machinery / Asset</div>
                                <div className="font-semibold text-slate-700">{tx.equipmentSummary}</div>
                              </div>
                            )}
                            {tx.dueDate && (
                              <div>
                                <div className="text-[10px] font-bold text-slate-500 uppercase">Payment Due Date</div>
                                <div className={`font-semibold font-mono ${tx.daysOverdue > 0 ? 'text-red-600' : 'text-slate-700'}`}>
                                  {tx.dueDate.slice(0, 10)} {tx.daysOverdue > 0 ? `(${tx.daysOverdue}d overdue)` : ''}
                                </div>
                              </div>
                            )}
                            {tx.paymentMethod && (
                              <div>
                                <div className="text-[10px] font-bold text-slate-500 uppercase">Payment Channel</div>
                                <div className="font-semibold text-slate-700">{tx.paymentMethod}</div>
                              </div>
                            )}
                            {tx.createdByName && (
                              <div>
                                <div className="text-[10px] font-bold text-slate-500 uppercase">Audited By</div>
                                <div className="font-semibold text-slate-700">{tx.createdByName}</div>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
