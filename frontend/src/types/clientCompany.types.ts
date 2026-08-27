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
  totalEquipmentCount: number;
  totalServiceTicketsCount: number;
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
