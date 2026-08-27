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
