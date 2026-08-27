export interface EquipmentDto {
  id: number;
  companyId: number;
  companyName?: string | null;
  equipmentType: string;
  brand: string;
  model: string;
  serialNumber: string;
  locationNotes?: string | null;
  activeServiceRequestsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEquipmentPayload {
  companyId: number;
  equipmentType: string;
  brand: string;
  model: string;
  serialNumber: string;
  locationNotes?: string;
}

export interface UpdateEquipmentPayload {
  equipmentType: string;
  brand: string;
  model: string;
  serialNumber: string;
  locationNotes?: string;
}
