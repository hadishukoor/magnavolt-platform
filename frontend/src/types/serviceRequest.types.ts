export type ServicePriority = 'Low' | 'Medium' | 'High' | 'Emergency' | number;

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

export interface ServiceRequestAttachmentDto {
  id: number;
  originalFileName: string;
  contentType: string;
  fileSize: number;
  createdAt: string;
}

export interface ServiceRequestDto {
  id: number;
  referenceCode: string;
  customerId: number;
  customerName: string;
  companyName?: string;
  serviceLocation?: string;
  equipmentId?: number;
  equipmentSummary?: string;
  assignedStaffMemberId?: number;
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
}

export interface CreateServiceRequestDto {
  customerId: number;
  companyId?: number;
  equipmentId?: number;
  problemDescription: string;
  priority: number; // 0=Low, 1=Medium, 2=High, 3=Emergency
  preferredVisitDate?: string;
}

export interface UpdateServiceRequestStatusDto {
  status: number;
}

export interface AssignStaffDto {
  staffMemberId: number;
}

export interface RecordDiagnosisDto {
  diagnosticFindings: string;
  recommendedScope: string;
  estimatedLaborHours: number;
}
