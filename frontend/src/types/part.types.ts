export type PartStockStatus = 'Critical' | 'LowStock' | 'Sufficient' | number;

export interface PartDto {
  id: number;
  partNumber: string;
  partName: string;
  category: string;
  description?: string;
  stockQuantity: number;
  minimumStockQuantity: number;
  defaultSellingPriceAed: number;
  stockStatus: PartStockStatus;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePartDto {
  partNumber: string;
  partName: string;
  category: string;
  description?: string;
  stockQuantity: number;
  minimumStockQuantity: number;
  defaultSellingPriceAed: number;
  imageUrl?: string;
  isActive: boolean;
}

export interface UpdatePartDto {
  partNumber: string;
  partName: string;
  category: string;
  description?: string;
  minimumStockQuantity: number;
  defaultSellingPriceAed: number;
  imageUrl?: string;
  isActive: boolean;
}

export interface UpdateStockQuantityDto {
  newStockQuantity: number;
}
