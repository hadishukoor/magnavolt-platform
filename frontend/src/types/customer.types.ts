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
  createdAt: string;
  updatedAt: string;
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

