import { useState } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  useQuotationDetail,
  useSendQuotationEmail,
} from '../../features/quotations/hooks/useQuotations';
import { useServiceRequestDetail } from '../../features/servicerequests/hooks/useServiceRequests';
import { useInvoices } from '../../features/invoices/hooks/useInvoices';
import { quotationService } from '../../services/quotationService';
import { QuotationStatus } from '../../types/quotation.types';
import { ServiceRequestCompletionResultDto } from '../../types/serviceRequest.types';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { useToastStore } from '../../store/useToastStore';
import {
  ArrowLeft,
  Download,
  Mail,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { CommercialTraceabilityChain } from '../../components/common/CommercialTraceabilityChain';
import { CommercialJobActionPanel } from '../../components/common/CommercialJobActionPanel';
import { CommercialDocumentTabs } from '../../components/common/CommercialDocumentTabs';
import { QuotationDocument } from '../../components/documents';
import { CommercialQuotationEditor } from '../../components/quotations/CommercialQuotationEditor';
import { CompleteAndInvoiceModal } from '../../components/technician/CompleteAndInvoiceModal';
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
  const { data: srDetail } = useServiceRequestDetail(quotation?.serviceRequestId || 0);
  const { data: allInvoices } = useInvoices();
  const linkedInvoice = (allInvoices || []).find(
    (inv) =>
      inv.quotationId === quotationId ||
      (quotation?.serviceRequestId && inv.serviceRequestId === quotation.serviceRequestId)
  );

  const sendEmailMutation = useSendQuotationEmail();

  // View Mode: 'preview' (A4 Letterhead) vs 'edit' (Unified Commercial Editor)
  const [viewMode, setViewMode] = useState<'preview' | 'edit'>('preview');

  // Email Modal
  const [isEmailOpen, setIsEmailOpen] = useState(false);
  const [overrideEmail, setOverrideEmail] = useState('');

  // Complete & Invoice Modal State (Full Parity with Technician Workflow)
  const [completeInvoiceOpen, setCompleteInvoiceOpen] = useState(false);
  const [completionResultModal, setCompletionResultModal] = useState<ServiceRequestCompletionResultDto | null>(null);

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

  const handleSendEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotation) return;
    await sendEmailMutation.mutateAsync({
      id: quotation.id,
      data: { overrideRecipientEmail: overrideEmail || undefined },
    });
    setIsEmailOpen(false);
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
    <div className="space-y-5 max-w-6xl mx-auto font-sans pb-12">
      {/* 1. Header & Secondary Actions */}
      <AdminPageHeader
        title={`Quotation ${quotation.quotationNumber} (v${quotation.revisionNumber})`}
        subtitle={`Issued for ${quotation.customerName} on ${formatUaeDate(quotation.createdAt)}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleDownloadPdf} className="text-xs text-blue-700 bg-blue-50 border-blue-200 hover:bg-blue-100 cursor-pointer">
              <Download className="h-3.5 w-3.5 mr-1" /> PDF
            </Button>
            <Button size="sm" variant="outline" onClick={() => setIsEmailOpen(true)} className="text-xs text-purple-700 bg-purple-50 border-purple-200 hover:bg-purple-100 cursor-pointer">
              <Mail className="h-3.5 w-3.5 mr-1" /> Email
            </Button>
            <Button size="sm" variant="outline" onClick={handleWhatsApp} className="text-xs text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100 cursor-pointer">
              <WhatsAppIcon className="h-3.5 w-3.5 mr-1" /> WhatsApp
            </Button>
            {getStatusBadge(quotation.status)}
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
      </div>

      {/* 2. Commercial Traceability Chain Bar */}
      <CommercialTraceabilityChain
        serviceRequestId={quotation.serviceRequestId}
        serviceRequestReference={quotation.serviceRequestReference || srDetail?.referenceCode}
        customerName={quotation.customerName || srDetail?.customerName}
        companyName={quotation.companyName || srDetail?.companyName}
        quotationId={quotation.id}
        quotationNumber={quotation.quotationNumber}
        quotationStatus={quotation.status}
        quotationTotalAed={quotation.totalAmountAed}
        invoiceId={linkedInvoice?.id}
        invoiceNumber={linkedInvoice?.invoiceNumber}
        invoiceStatus={linkedInvoice?.status}
        invoiceTotalAed={linkedInvoice?.totalAmountAed}
        rolePrefix="admin"
      />

      {/* 3. Primary Job & Commercial Action Panel (Prominent Dark Workflow Strip) */}
      <CommercialJobActionPanel
        serviceRequestId={quotation.serviceRequestId}
        serviceRequestReference={quotation.serviceRequestReference || srDetail?.referenceCode}
        customerName={quotation.customerName || srDetail?.customerName}
        companyName={quotation.companyName || srDetail?.companyName}
        rolePrefix="admin"
        linkedInvoice={linkedInvoice}
        isJobReadyForInvoice={true}
        onCreateInvoiceClick={() => setCompleteInvoiceOpen(true)}
      />

      {/* 4. Mode View Switcher: Official Letterhead Preview vs Inline Commercial Editor */}
      <CommercialDocumentTabs
        activeTab={viewMode}
        onChange={setViewMode}
        previewLabel="Official Letterhead Preview"
        editLabel="Edit Commercial Details"
      />

      {/* 5. View Content: A4 Letterhead Document vs Unified Line-Item Editor */}
      {viewMode === 'preview' ? (
        <div className="bg-slate-100/60 p-2 sm:p-6 rounded-2xl border border-slate-200 shadow-inner flex justify-center">
          <QuotationDocument quotation={quotation} rolePrefix="admin" />
        </div>
      ) : (
        <CommercialQuotationEditor
          quotation={quotation}
          rolePrefix="admin"
          returnTo={returnTo}
          onSuccess={(revised) => {
            setViewMode('preview');
            navigate(`/admin/quotations/${revised.id}`);
          }}
          onCancel={() => setViewMode('preview')}
        />
      )}

      {/* Complete & Invoice Modal (Unified Administrative / Operational Invoicing) */}
      {srDetail && (
        <CompleteAndInvoiceModal
          isOpen={completeInvoiceOpen}
          onClose={() => setCompleteInvoiceOpen(false)}
          serviceRequest={srDetail}
          initialQuotation={quotation}
          onSuccess={(result: ServiceRequestCompletionResultDto) => {
            setCompleteInvoiceOpen(false);
            setCompletionResultModal(result);
          }}
        />
      )}

      {/* Completion Result Success Modal */}
      {completionResultModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-emerald-200">
            <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="text-center">
              <h2 className="text-lg font-black text-slate-900">Job Complete & Invoiced!</h2>
              <p className="text-xs text-slate-500 mt-1">
                Job #{srDetail?.referenceCode} has been finalized and tax invoice{' '}
                <strong className="text-slate-900">#{completionResultModal.invoice.invoiceNumber}</strong> generated.
              </p>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 space-y-1.5 text-xs text-emerald-950">
              <div className="flex justify-between font-mono">
                <span>Invoice Total:</span>
                <span className="font-bold">{completionResultModal.invoice.totalAmountAed.toFixed(2)} AED</span>
              </div>
              <div className="flex justify-between font-mono text-[11px] text-emerald-700">
                <span>Payment Terms:</span>
                <span>{completionResultModal.invoice.paymentTerms}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate(`/admin/invoices/${completionResultModal.invoice.id}`)}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
              >
                View Invoice
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/quotations')}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Back to Quotations Ledger
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Send Email Modal */}
      <Dialog
        isOpen={isEmailOpen}
        onClose={() => setIsEmailOpen(false)}
        title={`Email Quotation ${quotation.quotationNumber}`}
      >
        <form onSubmit={handleSendEmailSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Recipient Email Override (Optional)
            </label>
            <input
              type="email"
              placeholder={quotation.customerEmail || 'Leave blank to use customer email'}
              value={overrideEmail}
              onChange={(e) => setOverrideEmail(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
            />
            <p className="text-xs text-slate-500 mt-1">
              Default recipient: <span className="font-semibold">{quotation.customerEmail || 'Not available'}</span>
            </p>
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <Button size="sm" variant="outline" type="button" onClick={() => setIsEmailOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" type="submit" disabled={sendEmailMutation.isPending}>
              {sendEmailMutation.isPending ? 'Sending...' : 'Send Quotation Email'}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}

export default QuotationDetail;
