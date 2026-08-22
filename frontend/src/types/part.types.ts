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

export interface BulkCreatePartItemDto {
  rowNumber: number;
  partNumber: string;
  partName: string;
  category: string;
  description?: string;
  stockQuantity: number;
  minimumStockQuantity: number;
  defaultSellingPriceAed: number;
  imageUrl?: string;
}

export interface BulkCreatePartsDto {
  items: BulkCreatePartItemDto[];
}

export interface BulkImportErrorDto {
  rowNumber: number;
  partNumber?: string;
  errorMessage: string;
}

export interface BulkImportResultDto {
  success: boolean;
  totalImported: number;
  errors: BulkImportErrorDto[];
}

export interface BulkSyncPartItemDto {
  rowNumber: number;
  partNumber: string;
  partName: string;
  category: string;
  description?: string;
  stockQuantity: number;
  minimumStockQuantity: number;
  defaultSellingPriceAed: number;
  imageUrl?: string;
  isActive: boolean;
  lastUpdatedAt?: string;
}

export interface BulkSyncPartsDto {
  items: BulkSyncPartItemDto[];
}

export interface BulkSyncConflictDto {
  rowNumber: number;
  partNumber: string;
  message: string;
  databaseUpdatedAt?: string;
  spreadsheetUpdatedAt?: string;
}

export interface BulkSyncResultDto {
  success: boolean;
  createdCount: number;
  updatedCount: number;
  inventoryChangedCount: number;
  unchangedCount: number;
  errors: BulkImportErrorDto[];
  conflicts: BulkSyncConflictDto[];
}
