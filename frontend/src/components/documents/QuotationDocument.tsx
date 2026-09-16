import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { DocumentHeader } from './DocumentHeader';
import { ClientInformationGrid } from './ClientInformationGrid';
import { ProjectScopeSection } from './ProjectScopeSection';
import { SparePartsTable } from './SparePartsTable';
import { LaborServicesTable } from './LaborServicesTable';
import { FinancialSummary } from './FinancialSummary';
import { DocumentSignatures } from './DocumentSignatures';
import { PaymentRemittance } from './PaymentRemittance';
import { DocumentPreviewViewport, A4_DOCUMENT_WIDTH } from './DocumentPreviewViewport';

import { formatUaeDate } from '../../utils/dateUtils';

export interface QuotationDocumentProps {
  quotation: {
    id: number;
    quotationNumber: string;
    revisionNumber?: number | null;
    createdAt?: string | Date | null;
    serviceRequestId?: number | null;
    serviceRequestReference?: string | null;
    customerName?: string | null;
    companyName?: string | null;
    customerPhone?: string | null;
    customerEmail?: string | null;
    customerTrn?: string | null;
    serviceAddress?: string | null;
    leadEngineerName?: string | null;
    assignedStaffName?: string | null;
    diagnosticFindings?: string | null;
    recommendedScope?: string | null;
    scopeSummary?: string | null;
    warrantyDuration?: number | null;
    warrantyUnit?: string | null;
    warrantyDescription?: string | null;
    validityDays?: number | null;
    expiryDate?: string | Date | null;
    paymentTerms?: string | null;
    companyAddress?: string | null;
    companyTrn?: string | null;
    tradeLicenseNumber?: string | null;
    items?: Array<{
      id?: number;
      partId?: number | null;
      itemType?: string | null;
      itemName?: string | null;
      itemDescription: string;
      brand?: string | null;
      model?: string | null;
      unit?: string | null;
      partNumber?: string | null;
      quantity?: number | null;
      unitPrice?: number | null;
      unitPriceAed?: number | null;
      discountAmountAed?: number | null;
      totalPrice?: number | null;
      totalPriceAed?: number | null;
      chargeAmount?: number | null;
      chargeAmountAed?: number | null;
      lineTotalAed?: number | null;
      sortOrder?: number | null;
    }> | null;
    subtotalAed?: number | null;
    discountAmountAed?: number | null;
    taxableSubtotalAed?: number | null;
    isVatApplied?: boolean | null;
    vatRate?: number | null;
    vatAmountAed?: number | null;
    totalAmountAed?: number | null;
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

export const QuotationDocument: React.FC<QuotationDocumentProps> = ({
  quotation,
  rolePrefix = 'admin',
  className = '',
}) => {
  const items = quotation.items || [];

  // Strictly categorize items: parts vs labor
  const isLaborItem = (i: any) => {
    const type = (i.itemType || '').toLowerCase();
    if (type === 'labor' || type === 'service') return true;
    if (i.partId !== null && i.partId !== undefined) return false;
    const unit = (i.unit || '').toUpperCase();
    if (unit === 'SRV' || unit === 'SVC' || unit === 'LABOR') return true;
    const name = (i.itemName || '').toLowerCase();
    if (name.includes('labor') || name.includes('service')) return true;
    const desc = (i.itemDescription || '').toLowerCase();
    return desc.includes('labor') || desc.includes('service') || desc.includes('diagnostic');
  };

  const parts = items.filter((i) => !isLaborItem(i));
  const laborItems = items.filter((i) => isLaborItem(i));

  const partsSubtotal = parts.reduce((sum, i) => {
    const val = i.totalPriceAed ?? i.totalPrice ?? i.lineTotalAed ?? ((i.quantity ?? 1) * (i.unitPriceAed ?? i.unitPrice ?? 0));
    return sum + val;
  }, 0);

  const laborSubtotal = laborItems.reduce((sum, i) => {
    const val = i.totalPriceAed ?? i.totalPrice ?? i.chargeAmountAed ?? i.chargeAmount ?? i.lineTotalAed ?? 0;
    return sum + val;
  }, 0);

  const isCommercial = Boolean(
    quotation.quotationType === 'Commercial' ||
    quotation.quotationType === 2 ||
    quotation.quotationNumber?.startsWith('CQ-')
  );

  const grossSubtotal = quotation.subtotalAed ?? (partsSubtotal + laborSubtotal);
  const discountAmount = quotation.discountAmountAed ?? 0;
  const additionalCharges = quotation.additionalChargesAed ?? 0;
  const taxableSubtotal = quotation.taxableSubtotalAed ?? (grossSubtotal - discountAmount + additionalCharges);
  const isVatApplied = quotation.isVatApplied ?? false;
  const vatRate = quotation.vatRate ?? 5;
  const vatAmount = quotation.vatAmountAed ?? (isVatApplied ? (taxableSubtotal * (vatRate / 100)) : 0);
  const grandTotal = quotation.totalAmountAed ?? (taxableSubtotal + vatAmount);

  return (
    <DocumentPreviewViewport className={className} documentWidth={A4_DOCUMENT_WIDTH}>
      <Card className="w-[794px] min-w-[794px] max-w-[794px] min-h-[1123px] border border-slate-200/80 shadow-sm bg-white overflow-hidden text-slate-900 rounded-xl print:shadow-none print:border-none print:w-full print:min-w-0 print:max-w-none print:min-h-0">
        {/* Top Letterhead Header */}
        <DocumentHeader
          documentType={isCommercial ? 'Quotation' : 'ServiceQuotation'}
          documentNumber={quotation.quotationNumber}
          issueDate={quotation.createdAt}
          revisionNumber={quotation.revisionNumber}
          companyAddress={quotation.companyAddress}
          companyTrn={quotation.companyTrn}
          tradeLicenseNumber={quotation.tradeLicenseNumber}
        />

        <CardContent className="p-8 space-y-6">
          {isCommercial ? (
            <>
              {/* Clean Commercial Customer & Document Details Box */}
              <div className="grid grid-cols-2 gap-4 print:grid-cols-2">
                <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4.5 space-y-2.5 print:bg-slate-50 print:border-slate-300">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    TO / CUSTOMER / COMPANY DETAILS
                  </span>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">
                      {quotation.companyName || quotation.customerName || 'Valued Client'}
                    </p>
                    {quotation.companyName && quotation.customerName && !quotation.companyName.toLowerCase().includes(quotation.customerName.toLowerCase()) && (
                      <p className="text-xs text-slate-600 font-medium">Attention / Contact: {quotation.customerName}</p>
                    )}
                  </div>

                  <div className="space-y-1 text-xs text-slate-600">
                    {quotation.customerPhone && (
                      <p className="flex items-center">
                        <span className="text-slate-400 w-16 shrink-0">Phone:</span>
                        <span className="font-mono text-slate-800">{quotation.customerPhone}</span>
                      </p>
                    )}
                    {quotation.customerEmail && (
                      <p className="flex items-center">
                        <span className="text-slate-400 w-16 shrink-0">Email:</span>
                        <span className="text-slate-800">{quotation.customerEmail}</span>
                      </p>
                    )}
                    {quotation.serviceAddress && (
                      <p className="flex items-start">
                        <span className="text-slate-400 w-16 shrink-0">Address:</span>
                        <span className="text-slate-800">{quotation.serviceAddress}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4.5 space-y-2.5 print:bg-slate-50 print:border-slate-300">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    COMMERCIAL DOCUMENT DETAILS
                  </span>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Quotation Number:</span>
                      <span className="font-bold text-slate-900 font-mono">{quotation.quotationNumber}</span>
                    </div>
                    {quotation.customerReference && (
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Customer Reference:</span>
                        <span className="font-semibold text-slate-900 font-mono">{quotation.customerReference}</span>
                      </div>
                    )}
                    {(quotation.validUntil || quotation.expiryDate) && (
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Valid Until:</span>
                        <span className="font-semibold text-slate-900 font-mono">{formatUaeDate(quotation.validUntil || quotation.expiryDate)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Currency:</span>
                      <span className="font-bold text-slate-900 font-mono">AED (United Arab Emirates Dirham)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quotation / Proposal Title Banner */}
              {(quotation.projectName || quotation.scopeSummary || quotation.attentionTo) && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 font-bold uppercase block text-[10px] tracking-wider">Quotation / Proposal Title:</span>
                    <span className="font-bold text-slate-900 text-sm">{quotation.projectName || quotation.scopeSummary || 'Commercial Proposal'}</span>
                  </div>
                  {quotation.attentionTo && (
                    <div>
                      <span className="text-slate-500 font-bold uppercase block text-[10px] tracking-wider">Attention To:</span>
                      <span className="font-semibold text-slate-800">{quotation.attentionTo}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Commercial Equipment & Line Items Table */}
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
                      <th className="py-2 px-3">Item Specification / Model / Brand</th>
                      <th className="py-2 px-2 text-center w-14">Unit</th>
                      <th className="py-2 px-2 text-center w-14">Qty</th>
                      <th className="py-2 px-3 text-right w-28">Unit (AED)</th>
                      <th className="py-2 px-3 text-right w-32">Total (AED)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {items.map((item, idx) => {
                      const lineTotal = item.lineTotalAed ?? ((item.quantity ?? 1) * (item.unitPriceAed ?? 0) - (item.discountAmountAed ?? 0));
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
                            {(item.unitPriceAed ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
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
              {/* Customer & Workflow Traceability Section (Service Quotation) */}
              <ClientInformationGrid
                customerName={quotation.customerName}
                companyName={quotation.companyName}
                customerPhone={quotation.customerPhone}
                customerEmail={quotation.customerEmail}
                customerTrn={quotation.customerTrn}
                serviceAddress={quotation.serviceAddress}
                serviceRequestId={quotation.serviceRequestId}
                serviceRequestReference={quotation.serviceRequestReference || quotation.customerReference}
                assignedSpecialist={quotation.leadEngineerName || quotation.assignedStaffName}
                paymentTerms={quotation.paymentTerms}
                validUntil={quotation.validUntil || quotation.expiryDate}
                isInvoice={false}
                rolePrefix={rolePrefix}
              />

              {/* Project Scope & Technical Remarks (Service Quotation) */}
              <ProjectScopeSection
                leadEngineerName={quotation.leadEngineerName || quotation.assignedStaffName}
                diagnosticFindings={quotation.diagnosticFindings}
                scopeSummary={quotation.scopeSummary}
                recommendedScope={quotation.recommendedScope}
                warrantyDuration={quotation.warrantyDuration}
                warrantyUnit={quotation.warrantyUnit}
                warrantyDescription={quotation.warrantyDescription}
              />

              {/* Table 1: Spare Parts */}
              {parts.length > 0 && <SparePartsTable parts={parts} />}

              {/* Table 2: Labor / Technical Services */}
              {laborItems.length > 0 && <LaborServicesTable services={laborItems} />}
            </>
          )}

          {/* Financial Summary */}
          <FinancialSummary
            isInvoice={false}
            partsSubtotal={partsSubtotal}
            laborSubtotal={laborSubtotal}
            grossSubtotal={grossSubtotal}
            discountAmount={discountAmount}
            taxableSubtotal={taxableSubtotal}
            isVatApplied={Boolean(isVatApplied)}
            vatRate={vatRate}
            vatAmount={vatAmount}
            grandTotal={grandTotal}
          />

          {/* Bank Payment Remittance Details */}
          <PaymentRemittance
            bankName={quotation.overrideBankName || quotation.bankName}
            accountName={quotation.overrideBankAccountName || quotation.bankAccountName}
            accountNumber={quotation.overrideBankAccountNumber || quotation.bankAccountNumber}
            iban={quotation.overrideIban || quotation.iban}
            currency={quotation.currency || quotation.currencyCode || 'AED'}
            branch={quotation.overrideBankBranch || quotation.bankBranch}
            swiftCode={quotation.overrideSwiftCode || quotation.swiftCode}
          />

          {/* Signature & Authorization Section */}
          <DocumentSignatures
            preparedByName={quotation.preparedByStaffName || quotation.createdByName || 'Authorized Specialist'}
            preparedByRole={quotation.preparedByStaffRole || (quotation.createdByName?.toLowerCase() === 'admin' ? 'Administrator' : null)}
            approvedByName="Admin"
            approvedByRole="Operations & Technical Authority"
            isInvoice={false}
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

export default QuotationDocument;

