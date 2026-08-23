import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { DocumentHeader } from './DocumentHeader';
import { ClientInformationGrid } from './ClientInformationGrid';
import { ProjectScopeSection } from './ProjectScopeSection';
import { SparePartsTable } from './SparePartsTable';
import { LaborServicesTable } from './LaborServicesTable';
import { FinancialSummary } from './FinancialSummary';
import { DocumentSignatures } from './DocumentSignatures';
import { DocumentPreviewViewport, A4_DOCUMENT_WIDTH } from './DocumentPreviewViewport';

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
  const parts = items.filter((i) => {
    if (i.itemType) return i.itemType.toLowerCase() === 'part' || i.itemType.toLowerCase() === 'parts';
    if (i.partId !== null && i.partId !== undefined) return true;
    const desc = (i.itemDescription || '').toLowerCase();
    return !desc.includes('labor') && !desc.includes('service') && !desc.includes('diagnostic');
  });

  const laborItems = items.filter((i) => {
    if (i.itemType) return i.itemType.toLowerCase() === 'labor' || i.itemType.toLowerCase() === 'service';
    if (i.partId !== null && i.partId !== undefined) return false;
    const desc = (i.itemDescription || '').toLowerCase();
    return desc.includes('labor') || desc.includes('service') || desc.includes('diagnostic') || !parts.includes(i);
  });

  const partsSubtotal = parts.reduce((sum, i) => {
    const val = i.totalPriceAed ?? i.totalPrice ?? i.lineTotalAed ?? ((i.quantity ?? 1) * (i.unitPriceAed ?? i.unitPrice ?? 0));
    return sum + val;
  }, 0);

  const laborSubtotal = laborItems.reduce((sum, i) => {
    const val = i.totalPriceAed ?? i.totalPrice ?? i.chargeAmountAed ?? i.chargeAmount ?? i.lineTotalAed ?? 0;
    return sum + val;
  }, 0);

  const grossSubtotal = quotation.subtotalAed ?? (partsSubtotal + laborSubtotal);
  const discountAmount = quotation.discountAmountAed ?? 0;
  const taxableSubtotal = quotation.taxableSubtotalAed ?? (grossSubtotal - discountAmount);
  const isVatApplied = quotation.isVatApplied ?? false;
  const vatRate = quotation.vatRate ?? 5;
  const vatAmount = quotation.vatAmountAed ?? (isVatApplied ? (taxableSubtotal * (vatRate / 100)) : 0);
  const grandTotal = quotation.totalAmountAed ?? 0;

  return (
    <DocumentPreviewViewport className={className} documentWidth={A4_DOCUMENT_WIDTH}>
      <Card className="w-[794px] min-w-[794px] max-w-[794px] min-h-[1123px] border border-slate-200/80 shadow-sm bg-white overflow-hidden text-slate-900 rounded-xl print:shadow-none print:border-none print:w-full print:min-w-0 print:max-w-none print:min-h-0">
        {/* Top Letterhead Header */}
        <DocumentHeader
          documentType="Quotation"
          documentNumber={quotation.quotationNumber}
          issueDate={quotation.createdAt}
          revisionNumber={quotation.revisionNumber}
          companyAddress={quotation.companyAddress}
          companyTrn={quotation.companyTrn}
          tradeLicenseNumber={quotation.tradeLicenseNumber}
        />

        <CardContent className="p-8 space-y-6">
          {/* Customer & Workflow Traceability Section */}
          <ClientInformationGrid
            customerName={quotation.customerName}
            companyName={quotation.companyName}
            customerPhone={quotation.customerPhone}
            customerEmail={quotation.customerEmail}
            customerTrn={quotation.customerTrn}
            serviceAddress={quotation.serviceAddress}
            serviceRequestId={quotation.serviceRequestId}
            serviceRequestReference={quotation.serviceRequestReference}
            assignedSpecialist={quotation.leadEngineerName || quotation.assignedStaffName}
            paymentTerms={quotation.paymentTerms}
            validUntil={quotation.expiryDate}
            isInvoice={false}
            rolePrefix={rolePrefix}
          />

          {/* Project Scope & Technical Remarks */}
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

          {/* Financial Summary */}
          <FinancialSummary
            isInvoice={false}
            partsSubtotal={partsSubtotal}
            laborSubtotal={laborSubtotal}
            grossSubtotal={grossSubtotal}
            discountAmount={discountAmount}
            taxableSubtotal={taxableSubtotal}
            isVatApplied={isVatApplied}
            vatRate={vatRate}
            vatAmount={vatAmount}
            grandTotal={grandTotal}
          />

          {/* Signature & Authorization Section */}
          <DocumentSignatures
            preparedByName={quotation.preparedByStaffName}
            preparedByRole={quotation.preparedByStaffRole}
            reviewedByName={quotation.reviewedByStaffName}
            reviewedByRole={quotation.reviewedByStaffRole}
            approvedByName={quotation.approvedByStaffName}
            approvedByRole={quotation.approvedByStaffRole}
            isInvoice={false}
          />
        </CardContent>

        {/* Official Legal Footer */}
        <div className="bg-slate-50 border-t border-slate-200/80 px-8 py-3 text-[11px] text-slate-500 flex flex-row justify-between items-center gap-2 print:bg-white">
          <span>© 2026 MAGNAVOLT TECHNICAL SERVICES L.L.C – S.P.C (UAE). All rights reserved.</span>
          <span>TRN: {quotation.companyTrn || '100492817200003'} &nbsp;•&nbsp; Dubai, United Arab Emirates</span>
        </div>
      </Card>
    </DocumentPreviewViewport>
  );
};

export default QuotationDocument;

