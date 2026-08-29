import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import {
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  X,
  Loader2,
  Download,
  Boxes,
  PlusCircle,
  RefreshCw,
  Clock,
} from 'lucide-react';
import {
  PartDto,
  BulkSyncPartItemDto,
  BulkImportErrorDto,
  BulkSyncConflictDto,
} from '../../types/part.types';
import { useBulkSyncParts } from '../../features/parts/hooks/useParts';
import { exportCurrentPartsCatalog } from '../../utils/partTemplateExport';

interface SyncPartsModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingParts: PartDto[];
}

type TabKey = 'all' | 'create' | 'update' | 'inventory' | 'unchanged' | 'conflicts' | 'errors';

interface FieldDiff {
  fieldName: string;
  oldVal: any;
  newVal: any;
}

interface AnalyzedRow {
  rowNum: number;
  item: BulkSyncPartItemDto;
  status: 'create' | 'update' | 'unchanged' | 'conflict' | 'error';
  diffs: FieldDiff[];
  hasStockDiff: boolean;
  conflictMsg?: string;
  errorMsgs: string[];
}

export const SyncPartsModal: React.FC<SyncPartsModalProps> = ({
  isOpen,
  onClose,
  existingParts,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analyzedRows, setAnalyzedRows] = useState<AnalyzedRow[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [serverErrors, setServerErrors] = useState<BulkImportErrorDto[]>([]);
  const [serverConflicts, setServerConflicts] = useState<BulkSyncConflictDto[]>([]);

  const bulkSyncMutation = useBulkSyncParts();

  const resetState = () => {
    setSelectedFile(null);
    setAnalyzedRows([]);
    setIsAnalyzing(false);
    setActiveTab('all');
    setServerErrors([]);
    setServerConflicts([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const normalizeHeader = (h: string): string => {
    return (h || '')
      .toLowerCase()
      .replace(/[*()]/g, '')
      .replace(/[\s_-]+/g, '')
      .trim();
  };

  const processWorkbook = async (file: File) => {
    setIsAnalyzing(true);
    setSelectedFile(file);
    setServerErrors([]);
    setServerConflicts([]);
    setAnalyzedRows([]);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });

      if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
        setServerErrors([{ rowNumber: 1, errorMessage: 'The uploaded file contains no worksheets.' }]);
        setIsAnalyzing(false);
        return;
      }

      // Read first sheet or one matching catalog / import
      const sheetName = workbook.SheetNames.find((s) => s.toLowerCase().includes('catalog') || s.toLowerCase().includes('spare')) || workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rawRows: any[] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

      if (rawRows.length < 2) {
        setServerErrors([{ rowNumber: 1, errorMessage: 'The spreadsheet contains no data rows.' }]);
        setIsAnalyzing(false);
        return;
      }

      const headerRow: string[] = (rawRows[0] || []).map((h: any) => String(h));
      const colMap: Record<string, number> = {};

      headerRow.forEach((h, idx) => {
        const norm = normalizeHeader(h);
        if (norm.includes('partnumber') || norm === 'sku' || norm === 'part#') colMap['partNumber'] = idx;
        else if (norm.includes('partname') || norm === 'name' || norm === 'title') colMap['partName'] = idx;
        else if (norm.includes('category') || norm === 'classification') colMap['category'] = idx;
        else if (norm.includes('description') || norm === 'desc' || norm === 'notes') colMap['description'] = idx;
        else if (norm.includes('sellingprice') || norm.includes('price') || norm.includes('aed')) colMap['price'] = idx;
        else if (norm.includes('stockquantity') || norm.includes('initialstock') || norm === 'stock' || norm === 'qty') colMap['stock'] = idx;
        else if (norm.includes('minimumstock') || norm.includes('minstock') || norm.includes('threshold')) colMap['minStock'] = idx;
        else if (norm.includes('image') || norm.includes('imageurl') || norm.includes('photo')) colMap['imageUrl'] = idx;
        else if (norm.includes('active') || norm === 'status' || norm === 'isactive') colMap['isActive'] = idx;
        else if (norm.includes('version') || norm.includes('lastupdated') || norm.includes('system') || norm.includes('timestamp')) colMap['version'] = idx;
      });

      // Validate required column mappings
      const missingHeaders: string[] = [];
      if (colMap['partNumber'] === undefined) missingHeaders.push('Part Number *');
      if (colMap['partName'] === undefined) missingHeaders.push('Part Name *');
      if (colMap['category'] === undefined) missingHeaders.push('Category *');
      if (colMap['price'] === undefined) missingHeaders.push('Selling Price (AED) *');
      if (colMap['stock'] === undefined) missingHeaders.push('Stock Quantity *');
      if (colMap['minStock'] === undefined) missingHeaders.push('Minimum Stock Threshold *');

      if (missingHeaders.length > 0) {
        setServerErrors([
          {
            rowNumber: 1,
            errorMessage: `Missing required column headers: ${missingHeaders.join(', ')}. Please use an exported catalog file.`,
          },
        ]);
        setIsAnalyzing(false);
        return;
      }

      // Map existing parts by lower-cased SKU
      const existingDbMap = new Map<string, PartDto>();
      (existingParts || []).forEach((p) => {
        existingDbMap.set(p.partNumber.trim().toLowerCase(), p);
      });

      const analyzed: AnalyzedRow[] = [];
      const seenFilePartNumbers = new Map<string, number>();

      for (let i = 1; i < rawRows.length; i++) {
        const row = rawRows[i];
        const rowNum = i + 1;

        const isRowEmpty = row.every((cell: any) => cell === '' || cell === null || cell === undefined);
        if (isRowEmpty) continue;

        const rawPartNumber = String(row[colMap['partNumber']] || '').trim();
        const rawPartName = String(row[colMap['partName']] || '').trim();
        const rawCategory = String(row[colMap['category']] || '').trim();
        const rawDescription = colMap['description'] !== undefined ? String(row[colMap['description']] || '').trim() : '';
        const rawPrice = row[colMap['price']];
        const rawStock = row[colMap['stock']];
        const rawMinStock = row[colMap['minStock']];
        const rawImageUrl = colMap['imageUrl'] !== undefined ? String(row[colMap['imageUrl']] || '').trim() : '';
        const rawActive = colMap['isActive'] !== undefined ? String(row[colMap['isActive']] || '').trim().toLowerCase() : 'true';
        const rawVersion = colMap['version'] !== undefined ? String(row[colMap['version']] || '').trim() : '';

        const errorMsgs: string[] = [];
        let conflictMsg: string | undefined = undefined;

        // 1. Part Number Validation
        if (!rawPartNumber) {
          errorMsgs.push('Part Number is required.');
        } else if (rawPartNumber.length > 50) {
          errorMsgs.push('Part Number cannot exceed 50 characters.');
        } else {
          const lowerPn = rawPartNumber.toLowerCase();
          if (seenFilePartNumbers.has(lowerPn)) {
            const firstRow = seenFilePartNumbers.get(lowerPn)!;
            errorMsgs.push(`Duplicate Part Number inside spreadsheet (first appeared on row ${firstRow}).`);
          } else {
            seenFilePartNumbers.set(lowerPn, rowNum);
          }
        }

        // 2. Part Name Validation
        if (!rawPartName) {
          errorMsgs.push('Part Name is required.');
        } else if (rawPartName.length > 150) {
          errorMsgs.push('Part Name cannot exceed 150 characters.');
        }

        // 3. Category Validation
        if (!rawCategory) {
          errorMsgs.push('Category is required.');
        } else if (rawCategory.length > 50) {
          errorMsgs.push('Category cannot exceed 50 characters.');
        }

        // 4. Price Validation
        const priceNum = typeof rawPrice === 'number' ? rawPrice : parseFloat(String(rawPrice).replace(/[^0-9.-]+/g, ''));
        if (isNaN(priceNum) || priceNum < 0) {
          errorMsgs.push('Selling Price must be a valid non-negative number (>= 0).');
        }

        // 5. Stock Validation
        const stockNum = typeof rawStock === 'number' ? rawStock : parseInt(String(rawStock).trim(), 10);
        if (isNaN(stockNum) || stockNum < 0 || !Number.isInteger(Number(rawStock))) {
          errorMsgs.push('Stock Quantity must be a valid non-negative integer (>= 0).');
        }

        // 6. Min Stock Validation
        const minStockNum = typeof rawMinStock === 'number' ? rawMinStock : parseInt(String(rawMinStock).trim(), 10);
        if (isNaN(minStockNum) || minStockNum < 0 || !Number.isInteger(Number(rawMinStock))) {
          errorMsgs.push('Minimum Stock Threshold must be a valid non-negative integer (>= 0).');
        }

        const isActiveVal = !(rawActive === 'false' || rawActive === '0' || rawActive === 'inactive' || rawActive === 'no');

        // Parse last updated version date
        let fileUpdatedAt: string | undefined = undefined;
        if (rawVersion) {
          const parsedDate = new Date(rawVersion);
          if (!isNaN(parsedDate.getTime())) {
            fileUpdatedAt = parsedDate.toISOString();
          }
        }

        const itemDto: BulkSyncPartItemDto = {
          rowNumber: rowNum,
          partNumber: rawPartNumber,
          partName: rawPartName,
          category: rawCategory,
          description: rawDescription || undefined,
          defaultSellingPriceAed: isNaN(priceNum) ? 0 : priceNum,
          stockQuantity: isNaN(stockNum) ? 0 : stockNum,
          minimumStockQuantity: isNaN(minStockNum) ? 5 : minStockNum,
          imageUrl: rawImageUrl || undefined,
          isActive: isActiveVal,
          lastUpdatedAt: fileUpdatedAt,
        };

        const diffs: FieldDiff[] = [];
        let hasStockDiff = false;
        let rowStatus: 'create' | 'update' | 'unchanged' | 'conflict' | 'error' = 'create';

        if (errorMsgs.length > 0) {
          rowStatus = 'error';
        } else {
          const existing = existingDbMap.get(rawPartNumber.toLowerCase());
          if (!existing) {
            rowStatus = 'create';
          } else {
            // Optimistic Concurrency Conflict Check
            if (fileUpdatedAt) {
              const dbTime = new Date(existing.updatedAt).getTime();
              const fileTime = new Date(fileUpdatedAt).getTime();
              // If DB updated >2 seconds after exported file time
              if (dbTime - fileTime > 2000) {
                conflictMsg = `Modified in database (${new Date(existing.updatedAt).toLocaleString()}) after spreadsheet export (${new Date(fileUpdatedAt).toLocaleString()}). Please export latest catalog.`;
                rowStatus = 'conflict';
              }
            }

            if (rowStatus !== 'conflict') {
              if (existing.partName !== rawPartName) diffs.push({ fieldName: 'Part Name', oldVal: existing.partName, newVal: rawPartName });
              if (existing.category !== rawCategory) diffs.push({ fieldName: 'Category', oldVal: existing.category, newVal: rawCategory });
              if ((existing.description || '') !== rawDescription) diffs.push({ fieldName: 'Description', oldVal: existing.description || '(empty)', newVal: rawDescription || '(empty)' });
              if (Number(existing.defaultSellingPriceAed) !== Number(itemDto.defaultSellingPriceAed)) {
                diffs.push({ fieldName: 'Selling Price (AED)', oldVal: Number(existing.defaultSellingPriceAed).toFixed(2), newVal: Number(itemDto.defaultSellingPriceAed).toFixed(2) });
              }
              if (existing.stockQuantity !== itemDto.stockQuantity) {
                hasStockDiff = true;
                diffs.push({ fieldName: 'Stock Quantity', oldVal: existing.stockQuantity, newVal: itemDto.stockQuantity });
              }
              if (existing.minimumStockQuantity !== itemDto.minimumStockQuantity) {
                diffs.push({ fieldName: 'Min Stock Threshold', oldVal: existing.minimumStockQuantity, newVal: itemDto.minimumStockQuantity });
              }
              if ((existing.imageUrl || '') !== (rawImageUrl || '')) {
                diffs.push({ fieldName: 'Image URL', oldVal: existing.imageUrl || '(none)', newVal: rawImageUrl || '(none)' });
              }
              if (existing.isActive !== itemDto.isActive) {
                diffs.push({ fieldName: 'Status', oldVal: existing.isActive ? 'Active' : 'Inactive', newVal: itemDto.isActive ? 'Active' : 'Inactive' });
              }

              if (diffs.length > 0) {
                rowStatus = 'update';
              } else {
                rowStatus = 'unchanged';
              }
            }
          }
        }

        analyzed.push({
          rowNum,
          item: itemDto,
          status: rowStatus,
          diffs,
          hasStockDiff,
          conflictMsg,
          errorMsgs,
        });
      }

      setAnalyzedRows(analyzed);
    } catch (err) {
      setServerErrors([
        {
          rowNumber: 1,
          errorMessage: err instanceof Error ? err.message : 'Failed to parse Excel file. Please ensure it is a valid .xlsx file.',
        },
      ]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processWorkbook(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    processWorkbook(file);
  };

  const handleSyncSubmit = async () => {
    const errorsCount = analyzedRows.filter((r) => r.status === 'error').length;
    const conflictsCount = analyzedRows.filter((r) => r.status === 'conflict').length;
    if (errorsCount > 0 || conflictsCount > 0 || analyzedRows.length === 0) return;

    const payload: BulkSyncPartItemDto[] = analyzedRows.map((r) => r.item);

    const res = await bulkSyncMutation.mutateAsync({
      items: payload,
    });

    if (res.success) {
      handleClose();
    } else {
      if (res.errors && res.errors.length > 0) setServerErrors(res.errors);
      if (res.conflicts && res.conflicts.length > 0) setServerConflicts(res.conflicts);
    }
  };

  // Metric Computations
  const createRows = analyzedRows.filter((r) => r.status === 'create');
  const updateRows = analyzedRows.filter((r) => r.status === 'update');
  const inventoryRows = analyzedRows.filter((r) => r.hasStockDiff);
  const unchangedRows = analyzedRows.filter((r) => r.status === 'unchanged');
  const conflictRows = analyzedRows.filter((r) => r.status === 'conflict');
  const errorRows = analyzedRows.filter((r) => r.status === 'error');

  const filteredRows = analyzedRows.filter((r) => {
    if (activeTab === 'create') return r.status === 'create';
    if (activeTab === 'update') return r.status === 'update';
    if (activeTab === 'inventory') return r.hasStockDiff;
    if (activeTab === 'unchanged') return r.status === 'unchanged';
    if (activeTab === 'conflicts') return r.status === 'conflict';
    if (activeTab === 'errors') return r.status === 'error';
    return true;
  });

  const totalModifications = createRows.length + updateRows.length;
  const isSyncBlocked = errorRows.length > 0 || conflictRows.length > 0 || serverErrors.length > 0 || serverConflicts.length > 0;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={handleClose}
      title="Catalog Synchronization & Bulk Update"
      className="max-w-4xl"
    >
      <div className="space-y-4 pt-2">
        {/* Upload Box / Drag & Drop Area */}
        {!selectedFile ? (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="border-2 border-dashed border-slate-300 hover:border-brand-orange bg-slate-50/70 hover:bg-amber-50/30 transition-all rounded-xl p-8 text-center cursor-pointer space-y-3"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
              <RefreshCw className="w-6 h-6 text-brand-orange" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">
                Click to upload or drag & drop updated Excel catalog spreadsheet
              </p>
              <p className="text-xs text-slate-500 pt-1">
                Upload an edited <span className="font-mono font-semibold text-slate-700">.xlsx</span> exported catalog file to sync changes safely.
              </p>
            </div>
            <div className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  exportCurrentPartsCatalog(existingParts);
                }}
                className="text-xs font-bold text-slate-700 border-slate-300 hover:bg-white"
              >
                <Download className="w-3.5 h-3.5 mr-1 text-slate-500" /> Export Current Database Catalog
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Selected File Card */}
            <div className="flex items-center justify-between p-3 bg-slate-100/90 rounded-lg border border-slate-200">
              <div className="flex items-center space-x-3 overflow-hidden">
                <FileSpreadsheet className="w-6 h-6 text-emerald-600 shrink-0" />
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 truncate">{selectedFile.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {(selectedFile.size / 1024).toFixed(1)} KB · {analyzedRows.length} total row(s) analyzed
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={resetState}
                className="h-8 px-2 text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4 mr-1" /> Change File
              </Button>
            </div>

            {/* Analysis Loading State */}
            {isAnalyzing ? (
              <div className="p-8 text-center space-y-2">
                <Loader2 className="w-6 h-6 animate-spin text-brand-orange mx-auto" />
                <p className="text-xs font-bold text-slate-700">Comparing spreadsheet rows with database & verifying versions...</p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Metrics Summary Badges */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs">
                  <div
                    onClick={() => setActiveTab('all')}
                    className={`p-2 rounded-lg border cursor-pointer transition-all ${
                      activeTab === 'all' ? 'bg-slate-900 text-white border-slate-900 font-bold' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="text-[10px] uppercase block opacity-80">Total Rows</span>
                    <span className="text-sm font-extrabold">{analyzedRows.length}</span>
                  </div>

                  <div
                    onClick={() => setActiveTab('create')}
                    className={`p-2 rounded-lg border cursor-pointer transition-all ${
                      activeTab === 'create' ? 'bg-blue-600 text-white border-blue-600 font-bold' : 'bg-blue-50 border-blue-200 text-blue-800'
                    }`}
                  >
                    <span className="text-[10px] uppercase block opacity-80">To Create</span>
                    <span className="text-sm font-extrabold">+{createRows.length}</span>
                  </div>

                  <div
                    onClick={() => setActiveTab('update')}
                    className={`p-2 rounded-lg border cursor-pointer transition-all ${
                      activeTab === 'update' ? 'bg-indigo-600 text-white border-indigo-600 font-bold' : 'bg-indigo-50 border-indigo-200 text-indigo-800'
                    }`}
                  >
                    <span className="text-[10px] uppercase block opacity-80">To Update</span>
                    <span className="text-sm font-extrabold">{updateRows.length}</span>
                  </div>

                  <div
                    onClick={() => setActiveTab('inventory')}
                    className={`p-2 rounded-lg border cursor-pointer transition-all ${
                      activeTab === 'inventory' ? 'bg-amber-600 text-white border-amber-600 font-bold' : 'bg-amber-50 border-amber-200 text-amber-800'
                    }`}
                  >
                    <span className="text-[10px] uppercase block opacity-80">Stock Qty</span>
                    <span className="text-sm font-extrabold">{inventoryRows.length}</span>
                  </div>

                  <div
                    onClick={() => setActiveTab('conflicts')}
                    className={`p-2 rounded-lg border cursor-pointer transition-all ${
                      activeTab === 'conflicts' ? 'bg-rose-600 text-white border-rose-600 font-bold' : conflictRows.length > 0 ? 'bg-rose-100 border-rose-300 text-rose-800 font-bold' : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    <span className="text-[10px] uppercase block opacity-80">Conflicts</span>
                    <span className="text-sm font-extrabold">{conflictRows.length}</span>
                  </div>

                  <div
                    onClick={() => setActiveTab('errors')}
                    className={`p-2 rounded-lg border cursor-pointer transition-all ${
                      activeTab === 'errors' ? 'bg-rose-700 text-white border-rose-700 font-bold' : errorRows.length > 0 ? 'bg-rose-100 border-rose-300 text-rose-800 font-bold' : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    <span className="text-[10px] uppercase block opacity-80">Errors</span>
                    <span className="text-sm font-extrabold">{errorRows.length}</span>
                  </div>
                </div>

                {/* Prominent Warning Banners */}
                {conflictRows.length > 0 && (
                  <div className="p-3 bg-rose-50 border border-rose-300 rounded-lg flex items-start space-x-2.5 text-xs text-rose-900">
                    <Clock className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block">
                        ⛔ Stale Spreadsheet Overwrite Blocked ({conflictRows.length} Conflict{conflictRows.length > 1 ? 's' : ''})
                      </span>
                      <p className="text-[11px] text-rose-800 pt-0.5">
                        One or more products were modified in the database after this spreadsheet was exported. Please export the latest live catalog to merge changes before syncing.
                      </p>
                    </div>
                  </div>
                )}

                {errorRows.length > 0 && (
                  <div className="p-3 bg-rose-50 border border-rose-300 rounded-lg flex items-start space-x-2.5 text-xs text-rose-900">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block">
                        ❌ Validation Failed ({errorRows.length} Invalid Row{errorRows.length > 1 ? 's' : ''})
                      </span>
                      <p className="text-[11px] text-rose-800 pt-0.5">
                        All rows must satisfy required fields, valid positive numbers, and unique Part Numbers before synchronization can proceed.
                      </p>
                    </div>
                  </div>
                )}

                {inventoryRows.length > 0 && conflictRows.length === 0 && errorRows.length === 0 && (
                  <div className="p-3 bg-amber-50 border border-amber-300 rounded-lg flex items-start space-x-2.5 text-xs text-amber-900">
                    <Boxes className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block">
                        ⚠️ Inventory Quantity Adjustments ({inventoryRows.length} Product{inventoryRows.length > 1 ? 's' : ''})
                      </span>
                      <p className="text-[11px] text-amber-800 pt-0.5">
                        Synchronizing will update the live stock on hand for {inventoryRows.length} spare part(s) using the values provided in this spreadsheet.
                      </p>
                    </div>
                  </div>
                )}

                {/* Diff Review Table */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-semibold px-1">
                    <span>Showing: {activeTab.toUpperCase()} ({filteredRows.length} item{filteredRows.length !== 1 ? 's' : ''})</span>
                    {totalModifications > 0 && (
                      <span className="text-emerald-700 font-bold">
                        {createRows.length} to create · {updateRows.length} to update ({inventoryRows.length} stock) · {unchangedRows.length} unchanged
                      </span>
                    )}
                  </div>

                  <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase text-[10px] sticky top-0">
                        <tr>
                          <th className="py-2 px-3">Row</th>
                          <th className="py-2 px-3">Action / Status</th>
                          <th className="py-2 px-3">Part #</th>
                          <th className="py-2 px-3">Product Name</th>
                          <th className="py-2 px-3">Proposed Field Changes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {filteredRows.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-8 text-center text-slate-400">
                              No items found in this tab.
                            </td>
                          </tr>
                        ) : (
                          filteredRows.map((row, idx) => (
                            <tr
                              key={idx}
                              className={`hover:bg-slate-50/80 ${
                                row.status === 'error'
                                  ? 'bg-rose-50/40'
                                  : row.status === 'conflict'
                                  ? 'bg-rose-50/50'
                                  : row.status === 'create'
                                  ? 'bg-blue-50/30'
                                  : row.hasStockDiff
                                  ? 'bg-amber-50/20'
                                  : ''
                              }`}
                            >
                              <td className="py-2 px-3 font-mono text-slate-500">{row.rowNum}</td>
                              <td className="py-2 px-3">
                                {row.status === 'create' && (
                                  <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                                    <PlusCircle className="w-3 h-3 mr-1" /> New Product
                                  </span>
                                )}
                                {row.status === 'update' && (
                                  <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                                    <RefreshCw className="w-3 h-3 mr-1" /> Update
                                  </span>
                                )}
                                {row.status === 'unchanged' && (
                                  <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                    <CheckCircle2 className="w-3 h-3 mr-1 text-slate-400" /> Unchanged
                                  </span>
                                )}
                                {row.status === 'conflict' && (
                                  <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                                    <Clock className="w-3 h-3 mr-1" /> Conflict
                                  </span>
                                )}
                                {row.status === 'error' && (
                                  <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                                    <AlertCircle className="w-3 h-3 mr-1" /> Invalid
                                  </span>
                                )}
                              </td>
                              <td className="py-2 px-3 font-mono font-bold text-slate-900">{row.item.partNumber || '—'}</td>
                              <td className="py-2 px-3 text-slate-800 truncate max-w-[150px]">{row.item.partName || '—'}</td>
                              <td className="py-2 px-3">
                                {row.status === 'error' ? (
                                  <span className="text-rose-700 font-semibold">{row.errorMsgs.join('; ')}</span>
                                ) : row.status === 'conflict' ? (
                                  <span className="text-rose-700 font-semibold">{row.conflictMsg}</span>
                                ) : row.status === 'create' ? (
                                  <span className="text-blue-800 text-[11px]">
                                    AED {row.item.defaultSellingPriceAed.toFixed(2)} · Stock: {row.item.stockQuantity} · {row.item.category}
                                  </span>
                                ) : row.diffs.length > 0 ? (
                                  <div className="space-y-0.5">
                                    {row.diffs.map((d, dIdx) => (
                                      <div key={dIdx} className="text-[11px]">
                                        <span className="font-semibold text-slate-600">{d.fieldName}: </span>
                                        <span className="line-through text-slate-400 mr-1">{String(d.oldVal)}</span>
                                        <span className={`font-bold ${d.fieldName === 'Stock Quantity' ? 'text-amber-700' : 'text-emerald-700'}`}>
                                          → {String(d.newVal)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-slate-400 text-[11px]">Identical to catalog database</span>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal Action Buttons */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-200">
          <Button type="button" variant="outline" size="sm" onClick={handleClose}>
            Cancel
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleSyncSubmit}
            disabled={
              isSyncBlocked ||
              analyzedRows.length === 0 ||
              totalModifications === 0 ||
              isAnalyzing ||
              bulkSyncMutation.isPending
            }
            className="bg-brand-orange hover:bg-[#CD832A] text-white font-bold cursor-pointer disabled:opacity-50"
          >
            {bulkSyncMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin text-white" />
                <span>Applying Sync...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-1.5" />
                <span>
                  Confirm & Sync {totalModifications > 0 ? `${totalModifications} Change(s)` : 'Catalog'}
                </span>
              </>
            )}
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
