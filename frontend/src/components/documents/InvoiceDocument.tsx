import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { DocumentHeader } from './DocumentHeader';
import { ClientInformationGrid } from './ClientInformationGrid';
import { ProjectScopeSection } from './ProjectScopeSection';
import { SettlementReceipt } from './SettlementReceipt';
import { SparePartsTable } from './SparePartsTable';
import { LaborServicesTable } from './LaborServicesTable';
import { FinancialSummary } from './FinancialSummary';
import { DocumentSignatures } from './DocumentSignatures';
import { DocumentPreviewViewport, A4_DOCUMENT_WIDTH } from './DocumentPreviewViewport';

export interface InvoiceDocumentProps {
  invoice: {
    id: number;
    invoiceNumber: string;
    quotationId?: number | null;
    quotationNumber?: string | null;
    serviceRequestId?: number | null;
    serviceRequestReference?: string | null;
    customerName?: string | null;
    companyName?: string | null;
    customerPhone?: string | null;
    customerEmail?: string | null;
    customerTrn?: string | null;
    serviceAddress?: string | null;
    assignedTechnicianName?: string | null;
    leadEngineerName?: string | null;
    scopeSummary?: string | null;
    warrantyDuration?: number | null;
    warrantyUnit?: string | null;
    warrantyDescription?: string | null;
    paymentTerms?: string | null;
    issuedAt?: string | Date | null;
    dueDate?: string | Date | null;
    dateOfSupply?: string | Date | null;
    companyAddress?: string | null;
    companyTrn?: string | null;
    tradeLicenseNumber?: string | null;
    items?: Array<{
      id?: number;
      partId?: number | null;
      itemType?: string | null;
      itemDescription: string;
      partNumber?: string | null;
      quantity?: number | null;
      unitPrice?: number | null;
      unitPriceAed?: number | null;
      totalPrice?: number | null;
      totalPriceAed?: number | null;
      chargeAmount?: number | null;
      chargeAmountAed?: number | null;
      lineTotalAed?: number | null;
    }> | null;
    subtotalAed?: number | null;
    discountAmountAed?: number | null;
    taxableSubtotalAed?: number | null;
    isVatApplied?: boolean | null;
    vatRate?: number | null;
    vatAmountAed?: number | null;
    totalAmountAed?: number | null;
    amountPaidAed?: number | null;
    balanceDueAed?: number | null;
    payments?: Array<{
      id?: number;
      amountAed?: number | null;
      amount?: number | null;
      paymentDate?: string | Date | null;
      createdAt?: string | Date | null;
      paymentMethod?: string | null;
      paymentReference?: string | null;
      notes?: string | null;
    }> | null;
    preparedByStaffName?: string | null;
    preparedByStaffRole?: string | null;
    reviewedByStaffName?: string | null;
    reviewedByStaffRole?: string | null;
    approvedByStaffName?: string | null;
    approvedByStaffRole?: string | null;
    [key: string]: any;
  };
  rolePrefix?: 'admin' | 'tech';
  className?: string;
}

import { PaymentRemittance } from './PaymentRemittance';
import { formatUaeDate } from '../../utils/dateUtils';

export const InvoiceDocument: React.FC<InvoiceDocumentProps> = ({
  invoice,
  rolePrefix = 'admin',
  className = '',
}) => {
  const items = invoice.items || [];
  const isCommercial =
    invoice.invoiceType === 'Commercial' ||
    invoice.invoiceType === 3 ||
    Boolean(invoice.isCommercialInvoice);

  // Categorize line items: Spare Parts vs Labor/Services
  const isLabor = (i: any) => {
    if (i.itemType) {
      const t = String(i.itemType).toLowerCase();
      if (t === 'labor' || t === 'service' || t === '1') return true;
      if (t === 'part' || t === 'parts' || t === 'product' || t === '0') return false;
    }
    if (i.partId !== null && i.partId !== undefined && i.partId > 0) return false;
    return true;
  };

  const parts = items.filter((i) => !isLabor(i));
  const laborItems = items.filter(isLabor);

  const partsSubtotal = parts.reduce((sum, i) => {
    const val = i.totalPriceAed ?? i.totalPrice ?? i.lineTotalAed ?? ((i.quantity ?? 1) * (i.unitPriceAed ?? i.unitPrice ?? 0));
    return sum + val;
  }, 0);

  const laborSubtotal = laborItems.reduce((sum, i) => {
    const val = i.totalPriceAed ?? i.totalPrice ?? i.chargeAmountAed ?? i.chargeAmount ?? i.lineTotalAed ?? 0;
    return sum + val;
  }, 0);

  const grossSubtotal = invoice.subtotalAed ?? (partsSubtotal + laborSubtotal);
  const discountAmount = invoice.discountAmountAed ?? 0;
  const taxableSubtotal = invoice.taxableSubtotalAed ?? (grossSubtotal - discountAmount);
  const isVatApplied = invoice.isVatApplied ?? false;
  const vatRate = invoice.vatRate ?? 5;
  const vatAmount = invoice.vatAmountAed ?? (isVatApplied ? (taxableSubtotal * (vatRate / 100)) : 0);
  const grandTotal = invoice.totalAmountAed ?? 0;
  const amountPaid = invoice.amountPaidAed ?? 0;
  const balanceDue = invoice.balanceDueAed ?? (grandTotal - amountPaid);

  const lastPayment = invoice.payments && invoice.payments.length > 0 ? invoice.payments[invoice.payments.length - 1] : null;

  return (
    <DocumentPreviewViewport className={className} documentWidth={A4_DOCUMENT_WIDTH}>
      <Card className="w-[794px] min-w-[794px] max-w-[794px] min-h-[1123px] border border-slate-200/80 shadow-sm bg-white overflow-hidden text-slate-900 rounded-xl print:shadow-none print:border-none print:w-full print:min-w-0 print:max-w-none print:min-h-0">
        {/* Top Letterhead Header */}
        <DocumentHeader
          documentType="Invoice"
          customDocumentTitle={isCommercial ? 'COMMERCIAL TAX INVOICE' : undefined}
          documentNumber={invoice.invoiceNumber}
          issueDate={invoice.issuedAt}
          dateOfSupply={invoice.dateOfSupply}
          companyAddress={invoice.companyAddress}
          companyTrn={invoice.companyTrn}
          tradeLicenseNumber={invoice.tradeLicenseNumber}
        />

        <CardContent className="p-8 space-y-6">
          {isCommercial ? (
            <>
              {/* Commercial Customer & Invoice Details Box */}
              <div className="grid grid-cols-2 gap-4 print:grid-cols-2">
                <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4.5 space-y-2.5 print:bg-slate-50 print:border-slate-300">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    TO / CLIENT / COMPANY DETAILS
                  </span>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">
                      {invoice.companyName || invoice.customerName || 'Valued Commercial Client'}
                    </p>
                    {invoice.companyName && invoice.customerName && !invoice.companyName.toLowerCase().includes(invoice.customerName.toLowerCase()) && (
                      <p className="text-xs text-slate-600 font-medium">Attention / Contact: {invoice.customerName}</p>
                    )}
                  </div>

                  <div className="space-y-1 text-xs text-slate-600">
                    {invoice.customerPhone && (
                      <p className="flex items-center">
                        <span className="text-slate-400 w-16 shrink-0">Phone:</span>
                        <span className="font-mono text-slate-800">{invoice.customerPhone}</span>
                      </p>
                    )}
                    {invoice.customerEmail && (
                      <p className="flex items-center">
                        <span className="text-slate-400 w-16 shrink-0">Email:</span>
                        <span className="text-slate-800">{invoice.customerEmail}</span>
                      </p>
                    )}
                    {invoice.serviceAddress && (
                      <p className="flex items-start">
                        <span className="text-slate-400 w-16 shrink-0">Address:</span>
                        <span className="text-slate-800">{invoice.serviceAddress}</span>
                      </p>
                    )}
                    {invoice.customerTrn && (
                      <p className="flex items-center">
                        <span className="text-slate-400 w-16 shrink-0">Client TRN:</span>
                        <span className="font-mono font-semibold text-slate-800">{invoice.customerTrn}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4.5 space-y-2.5 print:bg-slate-50 print:border-slate-300">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    COMMERCIAL TAX INVOICE DETAILS
                  </span>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Invoice Number:</span>
                      <span className="font-bold text-slate-900 font-mono">{invoice.invoiceNumber}</span>
                    </div>
                    {invoice.customerReference && (
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Customer Reference:</span>
                        <span className="font-semibold text-slate-900 font-mono">{invoice.customerReference}</span>
                      </div>
                    )}
                    {invoice.dueDate && (
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Payment Due Date:</span>
                        <span className="font-semibold text-slate-900 font-mono">{formatUaeDate(invoice.dueDate)}</span>
                      </div>
                    )}
                    {invoice.paymentTerms && (
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Payment Terms:</span>
                        <span className="font-semibold text-slate-800">{invoice.paymentTerms}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Currency:</span>
                      <span className="font-bold text-slate-900 font-mono">AED (United Arab Emirates Dirham)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Project / Proposal Title Banner */}
              {(invoice.projectName || invoice.scopeSummary || invoice.attentionTo) && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 font-bold uppercase block text-[10px] tracking-wider">Project / Order Title:</span>
                    <span className="font-bold text-slate-900 text-sm">{invoice.projectName || invoice.scopeSummary}</span>
                  </div>
                  {invoice.attentionTo && (
                    <div>
                      <span className="text-slate-500 font-bold uppercase block text-[10px] tracking-wider">Attention:</span>
                      <span className="font-semibold text-slate-800">{invoice.attentionTo}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Commercial Line Items Table */}
              <div className="space-y-2">
                <div className="flex justify-between items-center pb-1 border-b-2 border-slate-900">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Commercial Items & Pricing Schedule
                  </h4>
                  <span className="text-xs font-semibold text-slate-500">
                    Subtotal: AED {grossSubtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-900 text-white font-bold">
                      <th className="py-2 px-3 text-center w-10">#</th>
                      <th className="py-2 px-3">Item Specification / Description</th>
                      <th className="py-2 px-2 text-center w-14">Unit</th>
                      <th className="py-2 px-2 text-center w-14">Qty</th>
                      <th className="py-2 px-3 text-right w-28">Unit (AED)</th>
                      <th className="py-2 px-3 text-right w-32">Total (AED)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {items.map((item: any, idx: number) => {
                      const lineTotal = item.lineTotalAed ?? item.totalPriceAed ?? item.totalPrice ?? ((item.quantity ?? 1) * (item.unitPriceAed ?? item.unitPrice ?? 0));
                      const specs = [item.brand, item.model].filter(Boolean);

                      return (
                        <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                          <td className="py-2.5 px-3 text-center font-mono text-slate-500">{idx + 1}</td>
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-slate-900">
                              {item.itemName || item.itemDescription}
                              {specs.length > 0 && (
                                <span className="font-mono text-slate-700 font-semibold ml-1.5 text-[11px]">
                                  [{specs.join(' / ')}]
                                </span>
                              )}
                            </div>
                            {item.itemName && item.itemDescription && item.itemName !== item.itemDescription && (
                              <div className="text-[11px] text-slate-500 mt-0.5">{item.itemDescription}</div>
                            )}
                          </td>
                          <td className="py-2.5 px-2 text-center font-semibold text-slate-700">{item.unit || 'PCS'}</td>
                          <td className="py-2.5 px-2 text-center font-bold text-slate-900">{item.quantity || 1}</td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                            {(item.unitPriceAed ?? item.unitPrice ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                            {lineTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <>
              {/* Customer & Workflow Traceability Section (Service Invoice) */}
              <ClientInformationGrid
                customerName={invoice.customerName}
                companyName={invoice.companyName}
                customerPhone={invoice.customerPhone}
                customerEmail={invoice.customerEmail}
                customerTrn={invoice.customerTrn}
                serviceAddress={invoice.serviceAddress}
                serviceRequestId={invoice.serviceRequestId}
                serviceRequestReference={invoice.serviceRequestReference}
                quotationId={invoice.quotationId}
                quotationNumber={invoice.quotationNumber}
                assignedSpecialist={invoice.assignedTechnicianName || invoice.leadEngineerName}
                paymentTerms={invoice.paymentTerms}
                dueDate={invoice.dueDate}
                isInvoice={true}
                rolePrefix={rolePrefix}
              />

              {/* Project Scope & Technical Remarks */}
              <ProjectScopeSection
                leadEngineerName={invoice.assignedTechnicianName || invoice.leadEngineerName}
                scopeSummary={invoice.scopeSummary}
                warrantyDuration={invoice.warrantyDuration}
                warrantyUnit={invoice.warrantyUnit}
                warrantyDescription={invoice.warrantyDescription}
              />

              {/* Table 1: Spare Parts */}
              {parts.length > 0 && <SparePartsTable parts={parts} />}

              {/* Table 2: Labor / Technical Services */}
              {laborItems.length > 0 && <LaborServicesTable services={laborItems} />}
            </>
          )}

          {/* Payment Settlement Receipt Banner (if payment has been collected) */}
          {amountPaid > 0 && (
            <SettlementReceipt
              amountPaid={amountPaid}
              paymentMethod={lastPayment?.paymentMethod || 'Immediate Settlement'}
              paymentReference={lastPayment?.paymentReference}
              settlementDate={lastPayment?.paymentDate || invoice.issuedAt}
              isFullyPaid={balanceDue <= 0}
            />
          )}

          {/* Financial Summary */}
          <FinancialSummary
            isInvoice={true}
            partsSubtotal={partsSubtotal}
            laborSubtotal={laborSubtotal}
            grossSubtotal={grossSubtotal}
            discountAmount={discountAmount}
            taxableSubtotal={taxableSubtotal}
            isVatApplied={isVatApplied}
            vatRate={vatRate}
            vatAmount={vatAmount}
            grandTotal={grandTotal}
            amountPaid={amountPaid}
            balanceDue={balanceDue}
          />

          {/* Bank Payment Remittance Details */}
          <PaymentRemittance
            bankName={invoice.overrideBankName || invoice.bankName}
            accountName={invoice.overrideBankAccountName || invoice.bankAccountName}
            accountNumber={invoice.overrideBankAccountNumber || invoice.bankAccountNumber}
            iban={invoice.overrideIban || invoice.iban}
            currency={invoice.currency || invoice.currencyCode || 'AED'}
            branch={invoice.overrideBankBranch || invoice.bankBranch}
            swiftCode={invoice.overrideSwiftCode || invoice.swiftCode}
          />

          {/* Signature & Authorization Section */}
          <DocumentSignatures
            preparedByName={invoice.preparedByStaffName || invoice.createdByName || 'Authorized Specialist'}
            preparedByRole={invoice.preparedByStaffRole || (invoice.createdByName?.toLowerCase() === 'admin' ? 'Administrator' : null)}
            approvedByName="Admin"
            approvedByRole="Operations & Technical Authority"
            isInvoice={true}
          />
        </CardContent>

        {/* Official Legal Footer */}
        <div className="bg-slate-50 border-t border-slate-200/80 px-8 py-3 text-[11px] text-slate-500 space-y-1 print:bg-white">
          <p className="text-center italic text-slate-400 text-[10px]">
            This document has been digitally generated and is valid without a handwritten signature.
          </p>
          <div className="flex flex-row justify-between items-center gap-2">
            <span>© 2026 MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C. All rights reserved.</span>
            <span>Musaffah 32, Abu Dhabi, United Arab Emirates &nbsp;•&nbsp; +971 55 962 0032 &nbsp;•&nbsp; admin@magnavoltuae.com</span>
          </div>
        </div>
      </Card>
    </DocumentPreviewViewport>
  );
};

export default InvoiceDocument;


