import * as XLSX from 'xlsx';
import { PartDto } from '../types/part.types';

export interface SparePartTemplateRow {
  'Part Number *': string;
  'Part Name *': string;
  'Category *': string;
  'Description': string;
  'Selling Price (AED) *': number | string;
  'Initial Stock Quantity *': number | string;
  'Minimum Stock Threshold *': number | string;
  'Image URL': string;
}

export function downloadSparePartsTemplate(): void {
  // 1. Sheet 1: Sample Data Rows
  const sampleData: SparePartTemplateRow[] = [
    {
      'Part Number *': 'PRT-ELX-SAMPLE1',
      'Part Name *': 'Electrolux Washer Drain Valve 3 Inch',
      'Category *': 'Washer Parts',
      'Description': 'Heavy-duty motorized drain valve assembly for 28kg commercial washers.',
      'Selling Price (AED) *': 750.00,
      'Initial Stock Quantity *': 10,
      'Minimum Stock Threshold *': 3,
      'Image URL': '',
    },
    {
      'Part Number *': 'PRT-GRB-SAMPLE2',
      'Part Name *': 'Girbau Water Inlet Solenoid 220V',
      'Category *': 'Valves & Piping',
      'Description': 'Dual water inlet solenoid valve for commercial washer-extractors.',
      'Selling Price (AED) *': 380.00,
      'Initial Stock Quantity *': 20,
      'Minimum Stock Threshold *': 5,
      'Image URL': '',
    },
  ];

  const wsImport = XLSX.utils.json_to_sheet(sampleData);

  wsImport['!cols'] = [
    { wch: 22 }, // Part Number *
    { wch: 40 }, // Part Name *
    { wch: 20 }, // Category *
    { wch: 60 }, // Description
    { wch: 22 }, // Selling Price (AED) *
    { wch: 25 }, // Initial Stock Quantity *
    { wch: 28 }, // Minimum Stock Threshold *
    { wch: 30 }, // Image URL
  ];

  // 2. Sheet 2: Standard Instructions
  const instructionsData = [
    { 'MAGNAVOLT Spare Parts Catalog — Bulk Import Guidelines': 'COLUMN REQUIREMENTS & RULES' },
    { 'MAGNAVOLT Spare Parts Catalog — Bulk Import Guidelines': '----------------------------------------------------' },
    { 'MAGNAVOLT Spare Parts Catalog — Bulk Import Guidelines': '1. Part Number * (REQUIRED): Must be unique. Max 50 characters. Cannot be empty.' },
    { 'MAGNAVOLT Spare Parts Catalog — Bulk Import Guidelines': '2. Part Name * (REQUIRED): Descriptive name. Max 150 characters.' },
    { 'MAGNAVOLT Spare Parts Catalog — Bulk Import Guidelines': '3. Category * (REQUIRED): Classification (e.g. Washer Parts, Valves & Piping, Electronics, Dryer Parts, Ironer Parts, Mechanical, Belts & Drive).' },
    { 'MAGNAVOLT Spare Parts Catalog — Bulk Import Guidelines': '4. Description (OPTIONAL): Technical specifications, machine compatibility, or notes.' },
    { 'MAGNAVOLT Spare Parts Catalog — Bulk Import Guidelines': '5. Selling Price (AED) * (REQUIRED): Standard commercial selling price in AED. Must be a non-negative number (>= 0).' },
    { 'MAGNAVOLT Spare Parts Catalog — Bulk Import Guidelines': '6. Initial Stock Quantity * (REQUIRED): Starting inventory count on hand. Must be a non-negative integer (>= 0).' },
    { 'MAGNAVOLT Spare Parts Catalog — Bulk Import Guidelines': '7. Minimum Stock Threshold * (REQUIRED): Low-stock warning threshold. Must be a non-negative integer (>= 0). Default is 5.' },
    { 'MAGNAVOLT Spare Parts Catalog — Bulk Import Guidelines': '8. Image URL (OPTIONAL): Relative path or external image URL. If left empty, system uses default technical placeholder.' },
    { 'MAGNAVOLT Spare Parts Catalog — Bulk Import Guidelines': '' },
    { 'MAGNAVOLT Spare Parts Catalog — Bulk Import Guidelines': 'DUPLICATE & IMPORT SAFETY POLICY:' },
    { 'MAGNAVOLT Spare Parts Catalog — Bulk Import Guidelines': '• Create New Products Only: The import system will NOT overwrite existing catalog records.' },
    { 'MAGNAVOLT Spare Parts Catalog — Bulk Import Guidelines': '• If a Part Number already exists in the system or is duplicated in the file, it will be flagged as an error.' },
    { 'MAGNAVOLT Spare Parts Catalog — Bulk Import Guidelines': '• All-or-Nothing Policy: All rows must be valid for the batch to be inserted safely.' },
  ];

  const wsInstructions = XLSX.utils.json_to_sheet(instructionsData);
  wsInstructions['!cols'] = [{ wch: 100 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsImport, 'Spare Parts Import');
  XLSX.utils.book_append_sheet(wb, wsInstructions, 'Instructions');

  XLSX.writeFile(wb, 'magnavolt-spare-parts-import-template.xlsx');
}

export function exportCurrentPartsCatalog(parts: PartDto[]): void {
  const catalogData = (parts || []).map((p) => ({
    'Part Number *': p.partNumber,
    'Part Name *': p.partName,
    'Category *': p.category,
    'Description': p.description || '',
    'Selling Price (AED) *': p.defaultSellingPriceAed,
    'Stock Quantity *': p.stockQuantity,
    'Minimum Stock Threshold *': p.minimumStockQuantity,
    'Image URL': p.imageUrl || '',
    'Is Active (TRUE/FALSE) *': p.isActive ? 'TRUE' : 'FALSE',
    'Version / Last Updated (System)': p.updatedAt,
  }));

  const wsCatalog = XLSX.utils.json_to_sheet(catalogData);

  wsCatalog['!cols'] = [
    { wch: 22 }, // Part Number *
    { wch: 40 }, // Part Name *
    { wch: 20 }, // Category *
    { wch: 60 }, // Description
    { wch: 22 }, // Selling Price (AED) *
    { wch: 18 }, // Stock Quantity *
    { wch: 25 }, // Minimum Stock Threshold *
    { wch: 30 }, // Image URL
    { wch: 24 }, // Is Active (TRUE/FALSE) *
    { wch: 32 }, // Version / Last Updated (System)
  ];

  const syncInstructions = [
    { 'MAGNAVOLT Spare Parts Catalog — Synchronization Guidelines': 'HOW TO MAINTAIN & SYNCHRONIZE YOUR CATALOG' },
    { 'MAGNAVOLT Spare Parts Catalog — Synchronization Guidelines': '--------------------------------------------------------------' },
    { 'MAGNAVOLT Spare Parts Catalog — Synchronization Guidelines': '1. Part Number * (IDENTITY KEY): Identifies existing products. Do not alter existing Part Numbers.' },
    { 'MAGNAVOLT Spare Parts Catalog — Synchronization Guidelines': '2. Update Existing Products: Modify Part Name, Category, Description, Price, Stock, Min Threshold, or Image URL.' },
    { 'MAGNAVOLT Spare Parts Catalog — Synchronization Guidelines': '3. Add New Products: Add new rows at the bottom with new unique Part Numbers.' },
    { 'MAGNAVOLT Spare Parts Catalog — Synchronization Guidelines': '4. Deactivate Products: Set "Is Active" to FALSE. The part will be retired from active selection while preserving historical records.' },
    { 'MAGNAVOLT Spare Parts Catalog — Synchronization Guidelines': '5. Missing Rows: Products omitted from this file will NOT be deleted.' },
    { 'MAGNAVOLT Spare Parts Catalog — Synchronization Guidelines': '6. Version / Last Updated (System): Internal optimistic concurrency protection. Do not modify.' },
  ];

  const wsInstructions = XLSX.utils.json_to_sheet(syncInstructions);
  wsInstructions['!cols'] = [{ wch: 110 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsCatalog, 'Spare Parts Catalog');
  XLSX.utils.book_append_sheet(wb, wsInstructions, 'Instructions');

  const today = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `magnavolt-spare-parts-catalog-${today}.xlsx`);
}
