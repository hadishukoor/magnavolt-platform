import { InvoiceDto } from './invoice.types';

export type ServicePriority = 'Low' | 'Medium' | 'High' | 'Emergency' | number;

export enum AdminOverrideAction {
  OverrideCompletion = 1,
  CancelServiceRequest = 2,
  ForceWorkInProgress = 3,
  HoldServiceRequest = 4,
  RevertToAssigned = 5,
  UnassignAndReset = 6,
  RecordDiagnosis = 7,
}

export interface AdminOverrideRequestDto {
  action: AdminOverrideAction;
  overrideReason: string;
  confirmed?: boolean;
  notes?: string;
  diagnosticFindings?: string;
  estimatedLaborHours?: number;
  recommendedScope?: string;
}

export type ServiceRequestStatus =
  | 'Pending'
  | 'PendingReview'
  | 'InspectionAssigned'
  | 'InspectionRequired'
  | 'InProgress'
  | 'InDiagnosis'
  | 'Quoted'
  | 'QuotationPending'
  | 'QuotationApproved'
  | 'InRepair'
  | 'OnHold'
  | 'Completed'
  | 'Cancelled'
  | number;

export interface ServiceRequestAttachmentDto {
  id: number;
  originalFileName: string;
  contentType: string;
  fileSize: number;
  createdAt: string;
}

export interface ServiceRequestPartDto {
  id: number;
  serviceRequestId: number;
  partId?: number | null;
  partSource?: string;
  isExternalPart?: boolean;
  partNumber: string;
  partName: string;
  quantity: number;
  unitPriceAed: number;
  totalPriceAed: number;
  notes?: string;
  description?: string;
  supplier?: string;
  status?: string;
  quotationId?: number | null;
  quotationNumber?: string | null;
}

export interface AddServiceRequestPartDto {
  partId?: number | null;
  partSource?: 'Catalog' | 'External' | string;
  partName?: string;
  partNumber?: string;
  description?: string;
  supplier?: string;
  quantity: number;
  unitPrice?: number;
  unitPriceOverride?: number;
  notes?: string;
  saveToMasterCatalog?: boolean;
}

export interface UpdateServiceRequestPartDto {
  quantity: number;
  unitPriceOverride?: number;
  notes?: string;
}

export interface UpdateServiceRequestLocationDto {
  locationName?: string;
  locationArea?: string;
  serviceAddress?: string;
  landmarkNotes?: string;
  mapUrl?: string;
  latitude?: number;
  longitude?: number;
}

export interface ServiceRequestDto {
  id: number;
  referenceCode: string;
  customerId?: number | null;
  customerName: string;
  companyName?: string;
  serviceLocation?: string;
  equipmentId?: number | null;
  equipmentSummary?: string;
  assignedStaffMemberId?: number | null;
  assignedStaffName?: string;
  assignedStaffPhone?: string;
  priority: ServicePriority;
  status: ServiceRequestStatus;
  preferredVisitDate?: string;
  problemDescription: string;
  diagnosticFindings?: string;
  recommendedScope?: string;
  estimatedLaborHours?: number;
  diagnosedAt?: string;
  closedAt?: string;
  createdAt: string;
  updatedAt: string;
  attachments?: ServiceRequestAttachmentDto[];
  customerPhone?: string;
  customerEmail?: string;
  serviceType?: string | number;
  businessName?: string;
  contactPerson?: string;
  whatsAppNumber?: string;
  locationArea?: string;
  serviceAddress?: string;
  landmarkNotes?: string;
  locationName?: string;
  mapUrl?: string;
  latitude?: number;
  longitude?: number;
  creationSource?: string;
  createdByUserId?: number;
  createdByName?: string;
  equipmentType?: string;
  equipmentModel?: string;
  additionalNotes?: string;
  requiredParts?: ServiceRequestPartDto[];
  partsSubtotalAed?: number;
  // Authoritative Commercial & Lifecycle Summary
  primaryQuotationId?: number | null;
  primaryQuotationNumber?: string | null;
  quotationStatus?: string | number | null;
  quotationTotalAed?: number | null;
  hasQuotation?: boolean;
  primaryInvoiceId?: number | null;
  primaryInvoiceNumber?: string | null;
  invoiceStatus?: string | number | null;
  invoiceTotalAed?: number | null;
  invoiceAmountPaidAed?: number | null;
  invoiceBalanceDueAed?: number | null;
  hasInvoice?: boolean;
}

export interface CreateServiceRequestDto {
  customerId?: number | null;
  businessName?: string;
  contactPerson?: string;
  phone?: string;
  whatsAppNumber?: string;
  locationName?: string;
  locationArea?: string;
  serviceAddress?: string;
  landmarkNotes?: string;
  mapUrl?: string;
  latitude?: number;
  longitude?: number;
  equipmentType?: string;
  equipmentModel?: string;
  equipmentId?: number | null;
  assignedStaffMemberId?: number | null;
  problemDescription: string;
  priority: number; // 1=Low, 2=Normal, 3=High, 4=Emergency
  preferredVisitDate?: string;
  additionalNotes?: string;
  serviceType?: 'Standard' | 'QuickFix' | number;
}

export interface UpdateServiceRequestStatusDto {
  status: number;
  overrideReason?: string;
}

export interface AssignStaffDto {
  staffMemberId: number;
}

export interface RecordDiagnosisDto {
  diagnosticFindings: string;
  recommendedScope: string;
  estimatedLaborHours: number;
  overrideReason?: string;
}

export interface CompleteServiceRequestDto {
  completionNotes: string;
  overrideReason?: string;
}

export interface CompleteAndInvoiceServiceRequestDto {
  quotationId?: number | null;
  laborCharge: number;
  discountAmount: number;
  isVatApplied: boolean;
  vatRate?: number | null;
  paymentTerms: string;
  immediatePayment?: {
    amount: number;
    paymentMethod: string;
    paymentReference?: string;
    notes?: string;
  } | null;
  completionNotes: string;
  warrantyDescription?: string;
  warrantyDuration?: number;
  warrantyUnit?: string;
}

export interface CompleteAsQuickFixDto {
  scopeOfWork: string;
  laborCharge: number;
  parts?: Array<{
    partId?: number;
    itemDescription: string;
    quantity: number;
    unitPrice: number;
  }>;
  discountAmount?: number;
  isVatApplied?: boolean;
  vatRate?: number | null;
  paymentTerms?: string;
  immediatePayment?: {
    amount: number;
    paymentMethod: string;
    paymentReference?: string;
    notes?: string;
  } | null;
  notes?: string;
}

export interface ServiceRequestActivityDto {
  id: number;
  action: string;
  performedByUsername: string;
  performedByRole: string;
  isOverride: boolean;
  overrideReason?: string | null;
  createdAt: string;
}

export interface ServiceRequestCompletionResultDto {
  serviceRequest: ServiceRequestDto;
  invoice: InvoiceDto;
}

export interface UpdateServiceRequestDto {
  businessName?: string | null;
  contactPerson?: string | null;
  customerPhone?: string | null;
  whatsAppNumber?: string | null;
  locationName?: string | null;
  locationArea?: string | null;
  serviceAddress?: string | null;
  landmarkNotes?: string | null;
  mapUrl?: string | null;
  problemDescription: string;
  priority: ServicePriority;
  serviceType: string | number;
  preferredVisitDate?: string | null;
  equipmentType?: string | null;
  equipmentModel?: string | null;
  additionalNotes?: string | null;
}

