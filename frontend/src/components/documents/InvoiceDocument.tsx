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

export const InvoiceDocument: React.FC<InvoiceDocumentProps> = ({
  invoice,
  rolePrefix = 'admin',
  className = '',
}) => {
  const items = invoice.items || [];

  // Categorize line items: Spare Parts vs Labor/Services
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

  const grossSubtotal = invoice.subtotalAed ?? (partsSubtotal + laborSubtotal);
  const discountAmount = invoice.discountAmountAed ?? 0;
  const taxableSubtotal = invoice.taxableSubtotalAed ?? (grossSubtotal - discountAmount);
  const isVatApplied = invoice.isVatApplied ?? true;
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
          documentNumber={invoice.invoiceNumber}
          issueDate={invoice.issuedAt}
          dateOfSupply={invoice.dateOfSupply}
          companyAddress={invoice.companyAddress}
          companyTrn={invoice.companyTrn}
          tradeLicenseNumber={invoice.tradeLicenseNumber}
        />

        <CardContent className="p-8 space-y-6">
          {/* Customer & Workflow Traceability Section */}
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

          {/* Table 1: Spare Parts */}
          {parts.length > 0 && <SparePartsTable parts={parts} />}

          {/* Table 2: Labor / Technical Services */}
          {laborItems.length > 0 && <LaborServicesTable services={laborItems} />}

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

          {/* Signature & Authorization Section */}
          <DocumentSignatures
            preparedByName={invoice.preparedByStaffName || invoice.createdByName || 'Authorized Specialist'}
            preparedByRole={invoice.preparedByStaffRole || (invoice.createdByName?.toLowerCase() === 'admin' ? 'Administrator' : null)}
            approvedByName={invoice.approvedByName || invoice.approvedByStaffName || invoice.signatoryName || 'Authorized Representative'}
            approvedByRole={invoice.approvedByStaffRole || invoice.signatoryDesignation || 'Management'}
            isInvoice={true}
          />
        </CardContent>

        {/* Official Legal Footer */}
        <div className="bg-slate-50 border-t border-slate-200/80 px-8 py-3 text-[11px] text-slate-500 flex flex-row justify-between items-center gap-2 print:bg-white">
          <span>© 2026 MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C. All rights reserved.</span>
          <span>Musaffah 32, Abu Dhabi, United Arab Emirates &nbsp;•&nbsp; +971 55 962 0032 &nbsp;•&nbsp; info@magnavoltuae.com</span>
        </div>
      </Card>
    </DocumentPreviewViewport>
  );
};

export default InvoiceDocument;

