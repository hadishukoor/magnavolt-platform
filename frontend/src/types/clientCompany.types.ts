export interface ClientCompanyDto {
  id: number;
  companyName: string;
  tradeLicenseNumber?: string | null;
  trnNumber?: string | null;
  address?: string | null;
  city?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  website?: string | null;
  totalCustomersCount: number;
  totalFacilitiesCount: number;
  totalServiceTicketsCount: number;
  activeJobsCount: number;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CorporateContactDto {
  id: number;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  isArchived: boolean;
}

export interface CorporateFacilityDto {
  id: number;
  customerId: number;
  locationName: string;
  address: string;
  area?: string | null;
  city: string;
  isPrimary: boolean;
  contactPerson?: string | null;
  contactPhone?: string | null;
}

export interface CorporateServiceJobDto {
  id: number;
  referenceCode: string;
  equipmentSummary?: string | null;
  problemDescription: string;
  status: string;
  createdAt: string;
}

export interface CorporateQuotationDto {
  id: number;
  quotationNumber: string;
  quotationType: string;
  grandTotal: number;
  currencyCode: string;
  status: string;
  createdAt: string;
}

export interface CorporateInvoiceDto {
  id: number;
  invoiceNumber: string;
  invoiceType: string;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
  status: string;
  issuedAt: string;
}

export interface CorporateAccountProfileDto {
  id: number;
  companyName: string;
  tradeLicenseNumber?: string | null;
  trnNumber?: string | null;
  address?: string | null;
  city?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  website?: string | null;
  totalCustomersCount: number;
  totalFacilitiesCount: number;
  totalServiceTicketsCount: number;
  activeJobsCount: number;
  completedJobsCount: number;
  totalInvoicedAmount: number;
  totalOutstandingBalance: number;
  isArchived: boolean;
  contacts: CorporateContactDto[];
  facilities: CorporateFacilityDto[];
  recentJobs: CorporateServiceJobDto[];
  quotations: CorporateQuotationDto[];
  invoices: CorporateInvoiceDto[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateClientCompanyPayload {
  companyName: string;
  tradeLicenseNumber?: string;
  trnNumber?: string;
  address?: string;
  city?: string;
  contactPhone?: string;
  contactEmail?: string;
  website?: string;
}

export interface UpdateClientCompanyPayload {
  companyName: string;
  tradeLicenseNumber?: string;
  trnNumber?: string;
  address?: string;
  city?: string;
  contactPhone?: string;
  contactEmail?: string;
  website?: string;
}
