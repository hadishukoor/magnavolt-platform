export interface CustomerLocationDto {
  id: number;
  customerId: number;
  locationName: string;
  address: string;
  area?: string;
  city: string;
  landmarkNotes?: string;
  mapUrl?: string;
  latitude?: number;
  longitude?: number;
  contactPerson?: string;
  contactPhone?: string;
  isPrimary: boolean;
}

export interface CustomerSearchDto {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  companyId?: number;
  companyName?: string;
  trnNumber?: string;
  primaryAddress?: string;
  primaryArea?: string;
  primaryCity?: string;
  locationsCount: number;
  locations: CustomerLocationDto[];
  totalServiceRequests?: number;
  totalQuotations?: number;
  totalInvoices?: number;
  isArchived?: boolean;
  canPermanentlyDelete?: boolean;
  lastActiveAt?: string | null;
}

export interface CustomerDetailDto {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  companyId?: number;
  companyName?: string;
  tradeLicenseNumber?: string;
  trnNumber?: string;
  companyAddress?: string;
  companyCity?: string;
  companyPhone?: string;
  companyEmail?: string;
  primaryAddress?: string;
  primaryArea?: string;
  primaryCity?: string;
  locations: CustomerLocationDto[];
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateCustomerPayload {
  firstName: string;
  lastName?: string;
  email?: string;
  phone: string;
  companyId?: number;
  companyName?: string;
  trnNumber?: string;
  tradeLicenseNumber?: string;
  primaryAddress?: string;
  primaryArea?: string;
  primaryCity?: string;
  primaryLandmarkNotes?: string;
}

export interface CustomerServiceRequestSummaryDto {
  id: number;
  referenceCode: string;
  priority: string;
  status: string;
  serviceType: string;
  problemDescription: string;
  equipmentSummary?: string | null;
  createdAt: string;
  preferredVisitDate?: string | null;
}

export interface CustomerQuotationSummaryDto {
  id: number;
  quotationNumber: string;
  quotationType: string;
  status: string;
  grandTotal: number;
  currencyCode: string;
  createdAt: string;
}

export interface CustomerInvoiceSummaryDto {
  id: number;
  invoiceNumber: string;
  invoiceType: string;
  status: string;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
  currencyCode: string;
  issuedAt: string;
}

export interface CustomerEquipmentSummaryDto {
  id: number;
  equipmentType: string;
  brand: string;
  model: string;
  serialNumber: string;
  locationNotes?: string | null;
}

export interface CustomerHistoryDto {
  customer: CustomerDetailDto;
  serviceRequests: CustomerServiceRequestSummaryDto[];
  quotations: CustomerQuotationSummaryDto[];
  invoices: CustomerInvoiceSummaryDto[];
  equipment: CustomerEquipmentSummaryDto[];
  totalJobs: number;
  totalQuotations: number;
  totalInvoices: number;
  totalInvoicedAmount: number;
  totalOutstandingBalance: number;
  canPermanentlyDelete: boolean;
  deleteBlockedReason?: string | null;
}

export interface QuickCreateCustomerPayload {
  companyName?: string;
  firstName?: string;
  lastName?: string;
  contactPerson?: string;
  phone: string;
  email?: string;
  trnNumber?: string;
  tradeLicenseNumber?: string;
  // Initial Location
  locationName?: string;
  address?: string;
  area?: string;
  city?: string;
  landmarkNotes?: string;
  mapUrl?: string;
  latitude?: number;
  longitude?: number;
}

export interface CreateCustomerLocationPayload {
  locationName: string;
  address: string;
  area?: string;
  city?: string;
  landmarkNotes?: string;
  mapUrl?: string;
  latitude?: number;
  longitude?: number;
  contactPerson?: string;
  contactPhone?: string;
  isPrimary?: boolean;
}

export interface BulkCustomerImportRow {
  customerName?: string;
  companyName?: string;
  phone?: string;
  email?: string;
  facilityLocationName?: string;
  address?: string;
  city?: string;
  emirate?: string;
  notes?: string;
}

export interface BulkCustomerImportPreviewRow {
  rowNumber: number;
  customerName: string;
  companyName: string;
  phone: string;
  email: string;
  locationName: string;
  status: 'READY' | 'EXISTS' | 'ERROR' | string;
  message: string;
  canImport: boolean;
  originalData?: BulkCustomerImportRow;
}

export interface BulkCustomerImportPreviewResult {
  totalRows: number;
  readyCount: number;
  existingCount: number;
  errorCount: number;
  rows: BulkCustomerImportPreviewRow[];
}

export interface BulkCustomerImportExecuteRequest {
  rows: BulkCustomerImportRow[];
}

export interface BulkCustomerImportExecuteResult {
  totalImported: number;
  totalSkipped: number;
  errorsCount: number;
  importedCustomerIds: number[];
  messages: string[];
}

