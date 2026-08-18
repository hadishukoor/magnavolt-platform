export interface TechnicianJobSummaryDto {
  id: number;
  referenceCode: string;
  status: string;
  stageName: string;
  customerOrBusinessName: string;
  priority: number;
  preferredVisitDate?: string | null;
  updatedAt: string;
}

export interface StaffMemberDto {
  id: number;
  staffName: string;
  phoneNumber: string;
  expertise: string;
  remarks?: string;
  isActive: boolean;
  userId?: number | null;
  username?: string | null;
  email?: string | null;
  hasAccount?: boolean;
  userRole?: string | null;
  isUserActive?: boolean | null;

  // Rich Workload Metrics
  assignedJobsCount?: number;
  activeJobsCount?: number;
  waitingJobsCount?: number;
  completedJobsCount?: number;
  assignedActiveJobsCount?: number;
  activeJobs?: TechnicianJobSummaryDto[];

  // Availability & Account status
  isAvailable?: boolean;
  availabilityStatus?: string; // 'Active' | 'Inactive'
  currentActiveJobReference?: string | null;
  currentActiveJobStatus?: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface CreateStaffMemberDto {
  staffName: string;
  phoneNumber: string;
  expertise: string;
  remarks?: string;
  isActive: boolean;
  createTechnicianAccount?: boolean;
  username?: string;
  email?: string;
  password?: string;
}

export interface UpdateStaffMemberDto {
  staffName: string;
  phoneNumber: string;
  expertise: string;
  remarks?: string;
  isActive: boolean;
  createTechnicianAccount?: boolean;
  username?: string;
  email?: string;
  password?: string;
  isUserActive?: boolean;
}
