import { useState } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  useQuotationDetail,
  useUpdateQuotationStatus,
  useReviseQuotation,
  useSendQuotationEmail,
  useGenerateInvoice,
} from '../../features/quotations/hooks/useQuotations';
import { useInvoices } from '../../features/invoices/hooks/useInvoices';
import { quotationService } from '../../services/quotationService';
import { staffService } from '../../services/staffService';
import { QuotationStatus, CreateQuotationItemDto } from '../../types/quotation.types';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { useToastStore } from '../../store/useToastStore';
import {
  ArrowLeft,
  Download,
  Mail,
  Receipt,
  RotateCcw,
  AlertCircle,
  Plus,
  Trash2,
  FileEdit,
} from 'lucide-react';
import { MagnavoltLogo } from '../../components/common/MagnavoltLogo';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { CommercialTraceabilityChain } from '../../components/common/CommercialTraceabilityChain';
import { formatUaeDate } from '../../utils/dateUtils';

export function QuotationDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const returnSrId = searchParams.get('serviceRequestId');

  const quotationId = Number(id);
  const navigate = useNavigate();
  const { addToast } = useToastStore();

  const { data: quotation, isLoading, isError } = useQuotationDetail(quotationId);
  const { data: allInvoices } = useInvoices();
  const linkedInvoice = (allInvoices || []).find((inv) => inv.quotationId === quotationId);
  const statusMutation = useUpdateQuotationStatus();
  const reviseMutation = useReviseQuotation();
  const sendEmailMutation = useSendQuotationEmail();
  const generateInvoiceMutation = useGenerateInvoice();

  // Modals
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<number>(0);

  const [isReviseOpen, setIsReviseOpen] = useState(false);
  const [reviseDiscount, setReviseDiscount] = useState<number>(0);
  const [reviseValidity, setReviseValidity] = useState<number>(30);
  const [reviseNotes, setReviseNotes] = useState<string>('');
  const [reviseItems, setReviseItems] = useState<CreateQuotationItemDto[]>([]);

  const [isEmailOpen, setIsEmailOpen] = useState(false);
  const [overrideEmail, setOverrideEmail] = useState('');

  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [paymentTermsDays, setPaymentTermsDays] = useState(30);

  // Edit Commercial Details Modal State
  const [isCommercialOpen, setIsCommercialOpen] = useState(false);
  const [editPaymentTerms, setEditPaymentTerms] = useState('Net 30 Days');
  const [editWarrantyDuration, setEditWarrantyDuration] = useState(90);
  const [editWarrantyUnit, setEditWarrantyUnit] = useState('Days');
  const [editWarrantyDescription, setEditWarrantyDescription] = useState('Commercial warranty on OEM spare parts & workmanship');
  const [editScopeSummary, setEditScopeSummary] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editPreparedBy, setEditPreparedBy] = useState<number | undefined>();
  const [editReviewedBy, setEditReviewedBy] = useState<number | undefined>();
  const [editApprovedBy, setEditApprovedBy] = useState<number | undefined>();
  const [staffList, setStaffList] = useState<any[]>([]);
  const [isSavingCommercial, setIsSavingCommercial] = useState(false);

  const handleOpenCommercialModal = async () => {
    if (!quotation) return;
    setEditPaymentTerms(quotation.paymentTerms || 'Net 30 Days');
    setEditWarrantyDuration(quotation.warrantyDuration || 90);
    setEditWarrantyUnit(quotation.warrantyUnit || 'Days');
    setEditWarrantyDescription(quotation.warrantyDescription || 'Commercial warranty on OEM spare parts & workmanship');
    setEditScopeSummary(quotation.scopeSummary || '');
    setEditNotes(quotation.notes || '');
    setEditPreparedBy(quotation.preparedByStaffId);
    setEditReviewedBy(quotation.reviewedByStaffId);
    setEditApprovedBy(quotation.approvedByStaffId);

    try {
      const staff = await staffService.getAll();
      setStaffList(staff);
    } catch {
      // fallback
    }
    setIsCommercialOpen(true);
  };

  const handleCommercialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotation) return;
    setIsSavingCommercial(true);
    try {
      await quotationService.updateCommercial(quotation.id, {
        paymentTerms: editPaymentTerms,
        warrantyDuration: editWarrantyDuration,
        warrantyUnit: editWarrantyUnit,
        warrantyDescription: editWarrantyDescription,
        scopeSummary: editScopeSummary,
        notes: editNotes,
        preparedByStaffId: editPreparedBy,
        reviewedByStaffId: editReviewedBy,
        approvedByStaffId: editApprovedBy,
      });
      addToast({ type: 'success', title: 'Commercial Details Updated', description: 'Quotation parameters and signatory assignments updated successfully.' });
      setIsCommercialOpen(false);
      window.location.reload();
    } catch {
      addToast({ type: 'error', title: 'Update Failed', description: 'Failed to update commercial details.' });
    } finally {
      setIsSavingCommercial(false);
    }
  };

  const getStatusBadge = (status: QuotationStatus) => {
    const s = typeof status === 'string' ? status.toLowerCase() : String(status);
    switch (s) {
      case 'draft':
      case '1':
        return <Badge variant="neutral">Draft</Badge>;
      case 'sent':
      case 'senttocustomer':
      case '2':
        return <Badge variant="warning">Sent</Badge>;
      case 'invoiced':
      case '6':
        return <Badge variant="success">Invoiced</Badge>;
      case 'revised':
      case 'superseded':
      case '5':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-300">
            Superseded
          </span>
        );
      case 'approved':
      case '3':
        return <Badge variant="success">Approved</Badge>;
      case 'rejected':
      case '4':
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="neutral">{String(status)}</Badge>;
    }
  };

  const handleDownloadPdf = async () => {
    if (!quotation) return;
    try {
      addToast({ type: 'info', title: 'Generating PDF', description: 'Preparing QuestPDF document...' });
      const blob = await quotationService.downloadPdf(quotation.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Quotation-${quotation.quotationNumber}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast({ type: 'error', title: 'PDF Error', description: 'Failed to download quotation PDF.' });
    }
  };

  const handleWhatsApp = async () => {
    if (!quotation) return;
    const phone = quotation.customerPhone || (quotation as any).phoneSnapshot;
    if (phone !== undefined && (!phone || phone.replace(/[^0-9]/g, '').length < 7)) {
      addToast({ type: 'warning', title: 'Customer Phone Unavailable', description: 'Customer WhatsApp number is not available.' });
      return;
    }
    try {
      const res = await quotationService.getWhatsAppUrl(quotation.id);
      if (res?.whatsAppUrl) {
        window.open(res.whatsAppUrl, '_blank');
      } else {
        addToast({ type: 'warning', title: 'Customer Phone Unavailable', description: 'Customer WhatsApp number is not available.' });
      }
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || err?.message || '';
      if (errMsg.toLowerCase().includes('phone')) {
        addToast({ type: 'warning', title: 'Customer Phone Unavailable', description: 'Customer WhatsApp number is not available.' });
      } else {
        addToast({ type: 'error', title: 'WhatsApp Sharing Failed', description: 'Could not generate WhatsApp link.' });
      }
    }
  };

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotation) return;
    await statusMutation.mutateAsync({ id: quotation.id, data: { status: Number(selectedStatus) } });
    setIsStatusOpen(false);
  };

  const handleOpenReviseModal = () => {
    if (!quotation) return;
    setReviseDiscount(quotation.discountAmountAed);
    setReviseValidity(30);
    setReviseNotes(`Revision of ${quotation.quotationNumber}`);
    setReviseItems(
      quotation.items.map((i) => ({
        partId: i.partId,
        itemDescription: i.itemDescription,
        quantity: i.quantity,
        unitPriceAed: i.unitPriceAed,
      }))
    );
    setIsReviseOpen(true);
  };

  const handleReviseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotation || reviseItems.length === 0) return;
    await reviseMutation.mutateAsync({
      id: quotation.id,
      data: {
        serviceRequestId: quotation.serviceRequestId,
        discountAmountAed: Number(reviseDiscount),
        validityDays: Number(reviseValidity),
        notes: reviseNotes,
        items: reviseItems,
      },
    });
    setIsReviseOpen(false);
  };

  const handleSendEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotation) return;
    await sendEmailMutation.mutateAsync({
      id: quotation.id,
      data: { overrideRecipientEmail: overrideEmail || undefined },
    });
    setIsEmailOpen(false);
  };

  const handleGenerateInvoiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotation) return;
    await generateInvoiceMutation.mutateAsync({
      quotationId: quotation.id,
      paymentTermsDays: Number(paymentTermsDays),
    });
    setIsInvoiceOpen(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (isError || !quotation) {
    return (
      <div className="space-y-6">
        <AdminPageHeader title="Quotation Detail" />
        <Card className="border-red-200 bg-red-50 text-center p-8">
          <AlertCircle className="mx-auto h-8 w-8 text-red-500 mb-2" />
          <p className="font-bold text-red-900 text-sm">Commercial Quotation Record Not Found</p>
          <Button size="sm" variant="outline" onClick={() => navigate('/admin/quotations')} className="mt-4">
            Back to Quotations Ledger
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={`Quotation ${quotation.quotationNumber} (v${quotation.revisionNumber})`}
        subtitle={`Issued for ${quotation.customerName} on ${formatUaeDate(quotation.createdAt)}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleDownloadPdf} className="text-xs text-blue-700 bg-blue-50 border-blue-200">
              <Download className="h-3.5 w-3.5 mr-1" /> Download PDF
            </Button>
            <Button size="sm" variant="outline" onClick={() => setIsEmailOpen(true)} className="text-xs text-purple-700 bg-purple-50 border-purple-200">
              <Mail className="h-3.5 w-3.5 mr-1" /> Email
            </Button>
            <Button size="sm" variant="outline" onClick={handleWhatsApp} className="text-xs text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100">
              <WhatsAppIcon className="h-3.5 w-3.5 mr-1" /> WhatsApp
            </Button>
            <Button size="sm" variant="outline" onClick={handleOpenCommercialModal} className="text-xs border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100">
              <FileEdit className="h-3.5 w-3.5 mr-1" /> Edit Commercial Details
            </Button>
            <Button size="sm" variant="outline" onClick={handleOpenReviseModal} className="text-xs border-slate-300 bg-white">
              <RotateCcw className="h-3.5 w-3.5 mr-1" /> Revise
            </Button>
            {linkedInvoice ? (
              <Link to={`/admin/invoices/${linkedInvoice.id}`}>
                <Button size="sm" className="text-xs bg-purple-600 hover:bg-purple-700 text-white font-bold">
                  <Receipt className="h-3.5 w-3.5 mr-1" /> View Invoice {linkedInvoice.invoiceNumber}
                </Button>
              </Link>
            ) : (
              <Button size="sm" onClick={() => setIsInvoiceOpen(true)} className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                <Receipt className="h-3.5 w-3.5 mr-1" /> Generate Invoice
              </Button>
            )}
          </div>
        }
      />

      <div className="flex items-center justify-between">
        {returnSrId || returnTo === 'serviceRequest' ? (
          <Link
            to={`/admin/servicerequests/${returnSrId || quotation.serviceRequestId}`}
            className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Back to Service Request
          </Link>
        ) : (
          <Link to="/admin/quotations" className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-900">
            <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Back to Quotations Ledger
          </Link>
        )}
        <div className="flex items-center space-x-2">
          <Button size="xs" variant="ghost" onClick={() => setIsStatusOpen(true)} className="text-xs">
            Edit Status
          </Button>
          {getStatusBadge(quotation.status)}
        </div>
      </div>

      {/* Commercial Traceability Chain Bar */}
      <CommercialTraceabilityChain
        serviceRequestId={quotation.serviceRequestId}
        serviceRequestReference={quotation.serviceRequestReference}
        customerName={quotation.customerName}
        companyName={quotation.companyName}
        quotationId={quotation.id}
        quotationNumber={quotation.quotationNumber}
        quotationStatus={quotation.status}
        quotationTotalAed={quotation.totalAmountAed}
        invoiceId={linkedInvoice?.id}
        invoiceNumber={linkedInvoice?.invoiceNumber}
        invoiceStatus={linkedInvoice?.status}
        invoiceTotalAed={linkedInvoice?.totalAmountAed}
        amountPaidAed={linkedInvoice?.amountPaidAed}
        balanceDueAed={linkedInvoice?.balanceDueAed}
        rolePrefix="admin"
      />

      {/* Official Enterprise Letterhead Document Viewer */}
      <Card className="border border-slate-200/80 shadow-sm bg-white overflow-hidden text-slate-900 rounded-xl print:shadow-none print:border-none">
        {/* Top Header: Enterprise SaaS 2-Column Layout */}
        <div className="bg-slate-900 text-white p-6 sm:p-8 border-b-2 border-amber-500">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="flex items-center space-x-4">
              <div className="p-2.5 bg-slate-950/80 rounded-xl border border-slate-800 shadow-inner flex items-center justify-center">
                <MagnavoltLogo variant="reverse" height={40} />
              </div>
              <div className="space-y-0.5">
                <h1 className="text-lg sm:text-xl font-black tracking-tight text-white uppercase">
                  MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C
                </h1>
                <p className="text-xs font-semibold text-amber-400 tracking-wide">
                  Commercial & Industrial Machinery Engineering Services
                </p>
                <p className="text-[11px] text-slate-400">
                  {quotation.companyAddress || 'P.O. Box 94821, Dubai & Abu Dhabi, United Arab Emirates'}
                </p>
                <p className="text-[11px] text-slate-300 font-mono font-medium">
                  TRN: {quotation.companyTrn || '100492817200003'} &nbsp;|&nbsp; Trade License: {quotation.tradeLicenseNumber || 'CN-1092834'}
                </p>
              </div>
            </div>

            <div className="text-left md:text-right space-y-1.5 shrink-0">
              <div className="inline-flex items-center bg-amber-500/15 border border-amber-500/30 text-amber-300 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider">
                COMMERCIAL QUOTATION
              </div>
              <p className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight">{quotation.quotationNumber}</p>
              <div className="flex md:justify-end items-center space-x-2 text-xs text-slate-300">
                <span>Revision: <strong className="text-amber-400 font-mono">v{quotation.revisionNumber}</strong></span>
                <span>•</span>
                <span>Issue Date: <strong className="text-slate-200">{formatUaeDate(quotation.createdAt)}</strong></span>
              </div>
            </div>
          </div>
        </div>

        <CardContent className="p-6 sm:p-8 space-y-6">
          {/* Customer & Workflow Traceability Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4.5 space-y-2.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                CLIENT / CUSTOMER INFORMATION
              </span>
              <div>
                <p className="font-bold text-slate-900 text-sm">{quotation.companyName || quotation.customerName}</p>
                {quotation.companyName && quotation.customerName && (
                  <p className="text-xs text-slate-600 font-medium">Attention: {quotation.customerName}</p>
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
                    <span className="text-slate-400 w-16 shrink-0">Site:</span>
                    <span className="text-slate-800">{quotation.serviceAddress}</span>
                  </p>
                )}
                <p className="flex items-center pt-0.5">
                  <span className="text-slate-400 w-16 shrink-0">Client TRN:</span>
                  <span className="font-mono font-medium text-slate-800">
                    {quotation.customerTrn ? quotation.customerTrn : 'Not provided'}
                  </span>
                </p>
              </div>
            </div>

            <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4.5 space-y-2.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                DOCUMENT & WORKFLOW TRACEABILITY
              </span>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Linked Service Ticket:</span>
                  <Link to={`/admin/servicerequests/${quotation.serviceRequestId}`} className="font-bold text-blue-700 hover:underline font-mono">
                    {quotation.serviceRequestReference || `SR-${quotation.serviceRequestId}`} (Job Ticket #{quotation.serviceRequestId})
                  </Link>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Assigned Specialist:</span>
                  <span className="font-semibold text-slate-900">
                    {quotation.assignedTechnicianName || quotation.leadEngineerName || 'Senior Engineering Specialist'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Validity Period:</span>
                  <span className="font-semibold text-slate-900 font-mono">
                    Valid until {formatUaeDate(quotation.validUntil)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Payment Terms:</span>
                  <span className="font-semibold text-slate-900">{quotation.paymentTerms || 'Net 30 Days'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Transaction Currency:</span>
                  <span className="font-bold text-slate-900 font-mono">AED (United Arab Emirates Dirham)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Project Scope & Technical Remarks */}
          <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-4.5 space-y-2 text-xs text-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                PROJECT SCOPE & TECHNICAL SPECIFICATIONS
              </span>
              <span className="text-[11px] text-slate-500">
                Lead Engineer: <strong className="text-slate-800">{quotation.assignedTechnicianName || quotation.leadEngineerName || 'Senior Engineering Specialist'}</strong>
              </span>
            </div>

            {quotation.equipmentSummary && (
              <p className="text-slate-700">
                <span className="font-semibold text-slate-900">Target Equipment:</span> <span className="font-mono">{quotation.equipmentSummary}</span>
              </p>
            )}

            {quotation.diagnosticFindings && (
              <p className="text-slate-700 leading-relaxed">
                <span className="font-semibold text-slate-900">Diagnostic Findings:</span> {quotation.diagnosticFindings}
              </p>
            )}

            <p className="text-slate-700 leading-relaxed">
              <span className="font-semibold text-slate-900">Scope of Work:</span> {quotation.scopeSummary || quotation.recommendedScope || 'Comprehensive diagnostic inspection, component replacement, and system calibration.'}
            </p>

            <p className="font-semibold text-amber-900 pt-0.5">
              Warranty Terms: <span className="font-normal text-amber-800">{quotation.warrantyDuration ? `${quotation.warrantyDuration} ${quotation.warrantyUnit} — ${quotation.warrantyDescription}` : '90 Days Commercial Warranty Valid'}</span>
            </p>
          </div>

          {/* Service & Spare Parts Line Items */}
          {(() => {
            const parts = quotation.items.filter(it => 
              it.itemType === 'Part' || 
              (it.itemType !== 'Labor' && it.partId != null) ||
              (it.itemType !== 'Labor' && it.quantity != null && it.quantity > 0 && !it.itemDescription.toLowerCase().includes('labor') && !it.itemDescription.toLowerCase().includes('overhaul') && !it.itemDescription.toLowerCase().includes('diagnostic') && !it.itemDescription.toLowerCase().includes('calibration'))
            );
            const laborItems = quotation.items.filter(it => !parts.includes(it));
            const partsSubtotal = parts.reduce((sum, p) => sum + (p.lineTotalAed || 0), 0);
            const laborSubtotal = laborItems.reduce((sum, l) => sum + (l.lineTotalAed || 0), 0);

            return (
              <div className="space-y-6">
                {/* Spare Parts Table */}
                {parts.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        Replacement Spare Parts & Hardware (OEM & Custom)
                      </span>
                      <span className="text-xs font-mono font-medium text-slate-600">
                        Parts Subtotal: <strong className="text-slate-900 font-bold">{partsSubtotal.toFixed(2)} AED</strong>
                      </span>
                    </div>
                    <div className="overflow-hidden border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                          <tr>
                            <th className="py-3 px-4 w-12 text-center text-slate-400">#</th>
                            <th className="py-3 px-4">Part Description / SKU</th>
                            <th className="py-3 px-3 text-center w-20">Qty</th>
                            <th className="py-3 px-4 text-right w-36">Unit Price (AED)</th>
                            <th className="py-3 px-4 text-right w-40">Total (AED)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white font-medium">
                          {parts.map((item, idx) => (
                            <tr key={item.id || idx} className={idx % 2 === 1 ? 'bg-slate-50/50 hover:bg-slate-50' : 'bg-white hover:bg-slate-50/50'}>
                              <td className="py-3 px-4 text-center text-slate-400 font-mono">{idx + 1}</td>
                              <td className="py-3 px-4 font-semibold text-slate-900">{item.itemDescription}</td>
                              <td className="py-3 px-3 text-center font-bold text-slate-800 font-mono">{item.quantity ?? 1}</td>
                              <td className="py-3 px-4 text-right font-mono text-slate-600">{(item.unitPriceAed ?? item.lineTotalAed).toFixed(2)}</td>
                              <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">{item.lineTotalAed.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Labor / Service Charges Table */}
                {laborItems.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        Labor & Technical Service Charges
                      </span>
                      <span className="text-xs font-mono font-medium text-slate-600">
                        Labor Subtotal: <strong className="text-slate-900 font-bold">{laborSubtotal.toFixed(2)} AED</strong>
                      </span>
                    </div>
                    <div className="overflow-hidden border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                          <tr>
                            <th className="py-3 px-4 w-12 text-center text-slate-400">#</th>
                            <th className="py-3 px-4">Scope of Work / Service Description</th>
                            <th className="py-3 px-4 text-right w-44">Labor / Service Charge (AED)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white font-medium">
                          {laborItems.map((item, idx) => (
                            <tr key={item.id || idx} className={idx % 2 === 1 ? 'bg-slate-50/50 hover:bg-slate-50' : 'bg-white hover:bg-slate-50/50'}>
                              <td className="py-3 px-4 text-center text-slate-400 font-mono">{idx + 1}</td>
                              <td className="py-3 px-4 font-semibold text-slate-900">{item.itemDescription}</td>
                              <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">{item.lineTotalAed.toFixed(2)} AED</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Financial Totals Breakdown */}
                <div className="flex justify-end pt-2">
                  <div className="w-full max-w-sm space-y-2.5 bg-slate-50/80 border border-slate-200 p-5 rounded-xl text-xs">
                    {partsSubtotal > 0 && (
                      <div className="flex justify-between items-center text-slate-600">
                        <span>Spare Parts Subtotal:</span>
                        <span className="font-mono font-semibold text-slate-900">{partsSubtotal.toFixed(2)} AED</span>
                      </div>
                    )}
                    {laborSubtotal > 0 && (
                      <div className="flex justify-between items-center text-slate-600">
                        <span>Labor / Service Charges:</span>
                        <span className="font-mono font-semibold text-slate-900">{laborSubtotal.toFixed(2)} AED</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center text-slate-600 border-t border-slate-200/80 pt-2">
                      <span className="font-medium">Gross Subtotal:</span>
                      <span className="font-mono font-bold text-slate-900">{quotation.subtotalAed.toFixed(2)} AED</span>
                    </div>
                    {quotation.discountAmountAed > 0 && (
                      <div className="flex justify-between items-center text-rose-600 font-semibold">
                        <span>Commercial Discount:</span>
                        <span className="font-mono">-{quotation.discountAmountAed.toFixed(2)} AED</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center text-slate-600">
                      <span>Taxable Subtotal:</span>
                      <span className="font-mono font-bold text-slate-900">
                        {(quotation.taxableSubtotalAed ?? (quotation.subtotalAed - quotation.discountAmountAed)).toFixed(2)} AED
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-slate-600">
                      <span className="flex items-center space-x-1.5">
                        <span>UAE VAT ({quotation.vatRate ?? 5}%):</span>
                        {quotation.isVatApplied ? (
                          <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-bold">5% APPLIED</span>
                        ) : (
                          <span className="text-[9px] bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded font-bold">EXEMPT</span>
                        )}
                      </span>
                      <span className="font-mono font-bold text-slate-900">{(quotation.vatAmountAed ?? 0).toFixed(2)} AED</span>
                    </div>
                    <div className="flex justify-between items-center pt-2.5 border-t-2 border-slate-300 bg-slate-900 text-white p-3.5 rounded-lg mt-2 shadow-sm">
                      <span className="text-xs font-black uppercase tracking-wider text-slate-200">GRAND TOTAL:</span>
                      <span className="text-xl font-black text-amber-400 font-mono">
                        {quotation.totalAmountAed.toFixed(2)} AED
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Multi-Stage Corporate Signatures & Approvals Section */}
          <div className="pt-6 border-t border-slate-200">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-xs">
              <div className="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-6">
                <span className="font-bold text-slate-900 text-[11px] block">
                  Prepared By: {quotation.preparedByStaffName || quotation.createdByName || 'Service Administration'}
                </span>
                <div className="border-b border-dashed border-slate-300 pb-1" />
                <span className="text-[10px] text-slate-500 block">{quotation.preparedByStaffRole || 'Created via Portal'}</span>
              </div>
              <div className="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-6">
                <span className="font-bold text-slate-900 text-[11px] block">
                  Reviewed By: {quotation.reviewedByStaffName || 'Lead Operations Engineer'}
                </span>
                <div className="border-b border-dashed border-slate-300 pb-1" />
                <span className="text-[10px] text-slate-500 block">{quotation.reviewedByStaffRole || 'Technical Operations'}</span>
              </div>
              <div className="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-6">
                <span className="font-bold text-slate-900 text-[11px] block">
                  Approved By: {quotation.signatoryName || quotation.approvedByName || 'Authorized Signatory'}
                </span>
                <div className="border-b border-dashed border-slate-300 pb-1" />
                <span className="text-[10px] text-slate-500 block">{quotation.signatoryDesignation || 'Director of Technical Operations'}</span>
              </div>
              <div className="p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-xl space-y-6">
                <span className="font-bold text-slate-900 text-[11px] block">Client Acceptance & Stamp</span>
                <div className="border-b border-dashed border-slate-300 pb-1" />
                <span className="text-[10px] text-slate-500 block">Authorized Signature & Date</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modal 1: Update Status */}
      <Dialog isOpen={isStatusOpen} onClose={() => setIsStatusOpen(false)} title="Update Quotation Status">
        <form onSubmit={handleStatusSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Quotation Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(Number(e.target.value))}
              className="w-full h-10 px-3 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-slate-900"
            >
              <option value={1}>Draft</option>
              <option value={2}>Sent to Customer</option>
            </select>
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsStatusOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-magnavolt-navy hover:bg-slate-800 text-white" isLoading={statusMutation.isPending}>
              Update Status
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 2: Revise Quotation */}
      <Dialog isOpen={isReviseOpen} onClose={() => setIsReviseOpen(false)} title={`Issue Revision for ${quotation.quotationNumber}`}>
        <form onSubmit={handleReviseSubmit} className="space-y-4 pt-2 max-h-[75vh] overflow-y-auto pr-1">
          <p className="text-xs text-slate-600">
            Issuing a revision creates a new quotation record with an incremented revision number (v{quotation.revisionNumber + 1}).
          </p>

          <div className="space-y-2 border-t border-slate-200 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Line Items</span>
              <Button type="button" size="xs" variant="outline" onClick={() => setReviseItems([...reviseItems, { itemDescription: '', quantity: 1, unitPriceAed: 0 }])}>
                <Plus className="h-3 w-3 mr-1" /> Add Line
              </Button>
            </div>
            {reviseItems.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2 rounded-lg border border-slate-200">
                <div className="col-span-6">
                  <Input
                    type="text"
                    required
                    value={item.itemDescription}
                    onChange={(e) => {
                      const updated = [...reviseItems];
                      updated[idx].itemDescription = e.target.value;
                      setReviseItems(updated);
                    }}
                    className="h-8 text-xs bg-white"
                  />
                </div>
                <div className="col-span-2">
                  <Input
                    type="number"
                    min={1}
                    value={item.quantity ?? 1}
                    onChange={(e) => {
                      const updated = [...reviseItems];
                      updated[idx].quantity = Number(e.target.value);
                      setReviseItems(updated);
                    }}
                    className="h-8 text-xs bg-white text-center"
                  />
                </div>
                <div className="col-span-3">
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    value={item.unitPriceAed ?? 0}
                    onChange={(e) => {
                      const updated = [...reviseItems];
                      updated[idx].unitPriceAed = Number(e.target.value);
                      setReviseItems(updated);
                    }}
                    className="h-8 text-xs bg-white text-right"
                  />
                </div>
                <div className="col-span-1 text-center">
                  <button type="button" onClick={() => setReviseItems(reviseItems.filter((_, i) => i !== idx))} className="text-slate-400 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsReviseOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-magnavolt-navy hover:bg-slate-800 text-white" isLoading={reviseMutation.isPending}>
              Issue Revision v{quotation.revisionNumber + 1}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 3: Send Email */}
      <Dialog isOpen={isEmailOpen} onClose={() => setIsEmailOpen(false)} title={`Send Email — ${quotation.quotationNumber}`}>
        <form onSubmit={handleSendEmailSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Override Recipient Email (Optional)</label>
            <Input
              type="email"
              placeholder="e.g. customer@domain.ae"
              value={overrideEmail}
              onChange={(e) => setOverrideEmail(e.target.value)}
              className="h-9 text-xs"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsEmailOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-magnavolt-navy hover:bg-slate-800 text-white" isLoading={sendEmailMutation.isPending}>
              Dispatch Email
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 4: Generate Invoice */}
      <Dialog isOpen={isInvoiceOpen} onClose={() => setIsInvoiceOpen(false)} title={`Generate Invoice — ${quotation.quotationNumber}`}>
        <form onSubmit={handleGenerateInvoiceSubmit} className="space-y-4 pt-2">
          <p className="text-xs text-slate-600">
            Generate 100% immutable billing invoice snapshot from approved quotation totals ({quotation.totalAmountAed.toFixed(2)} AED).
          </p>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Terms (Days)</label>
            <Input
              type="number"
              min={0}
              value={paymentTermsDays}
              onChange={(e) => setPaymentTermsDays(Number(e.target.value))}
              className="h-9 text-xs"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsInvoiceOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white" isLoading={generateInvoiceMutation.isPending}>
              Generate Immutable Invoice Snapshot
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 5: Edit Commercial Details */}
      <Dialog isOpen={isCommercialOpen} onClose={() => setIsCommercialOpen(false)} title={`Edit Commercial Parameters — ${quotation.quotationNumber}`}>
        <form onSubmit={handleCommercialSubmit} className="space-y-4 pt-2 max-h-[75vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Terms</label>
              <select
                value={editPaymentTerms}
                onChange={(e) => setEditPaymentTerms(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-300 bg-white px-3 text-xs focus:ring-2 focus:ring-amber-500"
              >
                <option value="Immediate">Immediate</option>
                <option value="Net 7 Days">Net 7 Days</option>
                <option value="Net 15 Days">Net 15 Days</option>
                <option value="Net 30 Days">Net 30 Days</option>
                <option value="Net 45 Days">Net 45 Days</option>
                <option value="Net 60 Days">Net 60 Days</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Warranty Duration (Number)</label>
              <Input
                type="number"
                value={editWarrantyDuration}
                onChange={(e) => setEditWarrantyDuration(Number(e.target.value))}
                className="h-9 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Warranty Unit</label>
              <select
                value={editWarrantyUnit}
                onChange={(e) => setEditWarrantyUnit(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-300 bg-white px-3 text-xs"
              >
                <option value="Days">Days</option>
                <option value="Months">Months</option>
                <option value="Years">Years</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Warranty Description</label>
              <Input
                type="text"
                value={editWarrantyDescription}
                onChange={(e) => setEditWarrantyDescription(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Scope of Work Summary</label>
            <textarea
              rows={3}
              value={editScopeSummary}
              onChange={(e) => setEditScopeSummary(e.target.value)}
              className="w-full rounded-md border border-slate-300 p-2 text-xs focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Commercial Notes / Terms</label>
            <textarea
              rows={2}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              className="w-full rounded-md border border-slate-300 p-2 text-xs focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="border-t border-slate-200 pt-3 space-y-3">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">Staff Directory Signatories</span>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Prepared By</label>
                <select
                  value={editPreparedBy || ''}
                  onChange={(e) => setEditPreparedBy(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full h-8 rounded border border-slate-300 text-xs px-2"
                >
                  <option value="">-- Select Staff --</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>{s.staffName} ({s.expertise || 'Staff'})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Reviewed By</label>
                <select
                  value={editReviewedBy || ''}
                  onChange={(e) => setEditReviewedBy(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full h-8 rounded border border-slate-300 text-xs px-2"
                >
                  <option value="">-- Select Staff --</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>{s.staffName} ({s.expertise || 'Staff'})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Approved By</label>
                <select
                  value={editApprovedBy || ''}
                  onChange={(e) => setEditApprovedBy(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full h-8 rounded border border-slate-300 text-xs px-2"
                >
                  <option value="">-- Select Staff --</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>{s.staffName} ({s.expertise || 'Staff'})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsCommercialOpen(false)}>Cancel</Button>
            <Button type="submit" size="sm" className="bg-amber-600 hover:bg-amber-700 text-white" isLoading={isSavingCommercial}>
              Save Commercial Details
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
