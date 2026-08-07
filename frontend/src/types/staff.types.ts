export interface StaffMemberDto {
  id: number;
  staffName: string;
  phoneNumber: string;
  expertise: string;
  remarks?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStaffMemberDto {
  staffName: string;
  phoneNumber: string;
  expertise: string;
  remarks?: string;
  isActive: boolean;
}

export interface UpdateStaffMemberDto {
  staffName: string;
  phoneNumber: string;
  expertise: string;
  remarks?: string;
  isActive: boolean;
}
