import { ServiceRequestDto } from './serviceRequest.types';
import { InvoiceDto } from './invoice.types';

export interface QuickFixPartItemDto {
  partId?: number;
  itemDescription: string;
  quantity: number;
  unitPrice: number;
}

export interface QuickFixPaymentInputDto {
  amount: number;
  paymentMethod: 'Cash' | 'Card' | 'Bank Transfer' | 'Cheque' | 'Credit Sale' | string;
  paymentReference?: string;
  notes?: string;
}

export interface QuickFixRequestDto {
  scopeOfWork: string;
  customerId?: number;
  customerName?: string;
  customerFirstName?: string;
  customerLastName?: string;
  customerPhone?: string;
  customerEmail?: string;
  companyName?: string;
  equipmentId?: number;
  assignedStaffMemberId?: number;
  laborCharge: number;
  parts?: QuickFixPartItemDto[];
  discountAmount?: number;
  isVatApplied?: boolean;
  vatRate?: number;
  paymentTerms?: string;
  immediatePayment?: QuickFixPaymentInputDto;
  notes?: string;
  locationName?: string;
  locationArea?: string;
  serviceAddress?: string;
  landmarkNotes?: string;
  mapUrl?: string;
}

export interface QuickFixResultDto {
  serviceRequest: ServiceRequestDto;
  invoice: InvoiceDto;
}
