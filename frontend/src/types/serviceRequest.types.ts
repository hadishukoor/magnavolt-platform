export type ServicePriority = 'Low' | 'Medium' | 'High' | 'Emergency' | 0 | 1 | 2 | 3;

export type ServiceRequestStatus =
  | 'Pending'
  | 'InspectionAssigned'
  | 'InDiagnosis'
  | 'QuotationPending'
  | 'QuotationApproved'
  | 'InRepair'
  | 'Completed'
  | 'Cancelled'
  | number;

export interface ServiceRequestDto {
  id: number;
  referenceCode: string;
  customerId: number;
  customerName: string;
  companyName?: string;
  equipmentId?: number;
  equipmentSummary?: string;
  assignedStaffMemberId?: number;
  assignedStaffName?: string;
  assignedStaffPhone?: string;
  priority: ServicePriority;
  status: ServiceRequestStatus;
  preferredVisitDate?: string;
  problemDescription: string;
  closedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateServiceRequestDto {
  customerId: number;
  equipmentId?: number;
  priority: number; // 0=Low, 1=Medium, 2=High, 3=Emergency
  preferredVisitDate?: string;
  problemDescription: string;
}

export interface UpdateServiceRequestStatusDto {
  status: number; // 0=Pending, 1=InspectionAssigned, 2=InDiagnosis, 3=QuotationPending, 4=QuotationApproved, 5=InRepair, 6=Completed, 7=Cancelled
}

export interface AssignStaffDto {
  staffMemberId: number;
}
