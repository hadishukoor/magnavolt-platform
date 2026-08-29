import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import {
  Upload,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  X,
  Loader2,
  Download,
} from 'lucide-react';
import { PartDto, BulkCreatePartItemDto, BulkImportErrorDto } from '../../types/part.types';
import { useBulkImportParts } from '../../features/parts/hooks/useParts';
import { downloadSparePartsTemplate } from '../../utils/partTemplateExport';

interface ImportPartsModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingParts: PartDto[];
}

export const ImportPartsModal: React.FC<ImportPartsModalProps> = ({
  isOpen,
  onClose,
  existingParts,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<BulkCreatePartItemDto[]>([]);
  const [errors, setErrors] = useState<BulkImportErrorDto[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const bulkImportMutation = useBulkImportParts();

  const resetState = () => {
    setSelectedFile(null);
    setParsedRows([]);
    setErrors([]);
    setIsAnalyzing(false);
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
    setErrors([]);
    setParsedRows([]);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });

      if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
        setErrors([{ rowNumber: 1, errorMessage: 'The uploaded Excel file contains no worksheets.' }]);
        setIsAnalyzing(false);
        return;
      }

      // Read the first worksheet or the one named 'Spare Parts Import'
      const sheetName = workbook.SheetNames.includes('Spare Parts Import')
        ? 'Spare Parts Import'
        : workbook.SheetNames[0];

      const sheet = workbook.Sheets[sheetName];
      const rawRows: any[] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

      if (rawRows.length < 2) {
        setErrors([{ rowNumber: 1, errorMessage: 'The spreadsheet contains no data rows (only header or empty).' }]);
        setIsAnalyzing(false);
        return;
      }

      // Find Header Row (Row 1)
      const headerRow: string[] = (rawRows[0] || []).map((h: any) => String(h));
      const colMap: Record<string, number> = {};

      headerRow.forEach((h, idx) => {
        const norm = normalizeHeader(h);
        if (norm.includes('partnumber') || norm === 'sku' || norm === 'part#') colMap['partNumber'] = idx;
        else if (norm.includes('partname') || norm === 'name' || norm === 'title') colMap['partName'] = idx;
        else if (norm.includes('category') || norm === 'classification') colMap['category'] = idx;
        else if (norm.includes('description') || norm === 'desc' || norm === 'notes') colMap['description'] = idx;
        else if (norm.includes('sellingprice') || norm.includes('price') || norm.includes('aed')) colMap['price'] = idx;
        else if (norm.includes('initialstock') || norm.includes('stockquantity') || norm === 'stock' || norm === 'qty') colMap['stock'] = idx;
        else if (norm.includes('minimumstock') || norm.includes('minstock') || norm.includes('threshold')) colMap['minStock'] = idx;
        else if (norm.includes('image') || norm.includes('imageurl') || norm.includes('photo')) colMap['imageUrl'] = idx;
      });

      // Validate Header Presence
      const missingHeaders: string[] = [];
      if (colMap['partNumber'] === undefined) missingHeaders.push('Part Number *');
      if (colMap['partName'] === undefined) missingHeaders.push('Part Name *');
      if (colMap['category'] === undefined) missingHeaders.push('Category *');
      if (colMap['price'] === undefined) missingHeaders.push('Selling Price (AED) *');
      if (colMap['stock'] === undefined) missingHeaders.push('Initial Stock Quantity *');
      if (colMap['minStock'] === undefined) missingHeaders.push('Minimum Stock Threshold *');

      if (missingHeaders.length > 0) {
        setErrors([
          {
            rowNumber: 1,
            errorMessage: `Missing required column headers: ${missingHeaders.join(', ')}. Please use the standard template.`,
          },
        ]);
        setIsAnalyzing(false);
        return;
      }

      // Build Set of existing DB part numbers
      const existingDbPartNumbers = new Set(
        (existingParts || []).map((p) => p.partNumber.trim().toLowerCase())
      );

      const parsed: BulkCreatePartItemDto[] = [];
      const errorList: BulkImportErrorDto[] = [];
      const seenFilePartNumbers = new Map<string, number>();

      for (let i = 1; i < rawRows.length; i++) {
        const row = rawRows[i];
        const rowNum = i + 1; // 1-indexed Excel row number

        // Check if row is completely empty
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

        // 1. Validate Part Number
        if (!rawPartNumber) {
          errorList.push({ rowNumber: rowNum, partNumber: undefined, errorMessage: 'Part Number is required.' });
        } else if (rawPartNumber.length > 50) {
          errorList.push({ rowNumber: rowNum, partNumber: rawPartNumber, errorMessage: 'Part Number cannot exceed 50 characters.' });
        } else {
          const lowerPn = rawPartNumber.toLowerCase();
          if (seenFilePartNumbers.has(lowerPn)) {
            const firstRow = seenFilePartNumbers.get(lowerPn)!;
            errorList.push({
              rowNumber: rowNum,
              partNumber: rawPartNumber,
              errorMessage: `Duplicate Part Number inside spreadsheet (first appeared on row ${firstRow}).`,
            });
          } else {
            seenFilePartNumbers.set(lowerPn, rowNum);
          }

          if (existingDbPartNumbers.has(lowerPn)) {
            errorList.push({
              rowNumber: rowNum,
              partNumber: rawPartNumber,
              errorMessage: `Part Number '${rawPartNumber}' already exists in catalog database.`,
            });
          }
        }

        // 2. Validate Part Name
        if (!rawPartName) {
          errorList.push({ rowNumber: rowNum, partNumber: rawPartNumber, errorMessage: 'Part Name is required.' });
        } else if (rawPartName.length > 150) {
          errorList.push({ rowNumber: rowNum, partNumber: rawPartNumber, errorMessage: 'Part Name cannot exceed 150 characters.' });
        }

        // 3. Validate Category (Strictly required in V1)
        if (!rawCategory) {
          errorList.push({ rowNumber: rowNum, partNumber: rawPartNumber, errorMessage: 'Category is required (e.g. Washer Parts, Electronics).' });
        } else if (rawCategory.length > 50) {
          errorList.push({ rowNumber: rowNum, partNumber: rawPartNumber, errorMessage: 'Category cannot exceed 50 characters.' });
        }

        // 4. Validate Selling Price
        const priceNum = typeof rawPrice === 'number' ? rawPrice : parseFloat(String(rawPrice).replace(/[^0-9.-]+/g, ''));
        if (isNaN(priceNum) || priceNum < 0) {
          errorList.push({ rowNumber: rowNum, partNumber: rawPartNumber, errorMessage: 'Selling Price must be a valid non-negative number (>= 0).' });
        }

        // 5. Validate Initial Stock Quantity
        const stockNum = typeof rawStock === 'number' ? rawStock : parseInt(String(rawStock).trim(), 10);
        if (isNaN(stockNum) || stockNum < 0 || !Number.isInteger(Number(rawStock))) {
          errorList.push({ rowNumber: rowNum, partNumber: rawPartNumber, errorMessage: 'Initial Stock Quantity must be a valid non-negative integer (>= 0).' });
        }

        // 6. Validate Minimum Stock Threshold
        const minStockNum = typeof rawMinStock === 'number' ? rawMinStock : parseInt(String(rawMinStock).trim(), 10);
        if (isNaN(minStockNum) || minStockNum < 0 || !Number.isInteger(Number(rawMinStock))) {
          errorList.push({ rowNumber: rowNum, partNumber: rawPartNumber, errorMessage: 'Minimum Stock Threshold must be a valid non-negative integer (>= 0).' });
        }

        parsed.push({
          rowNumber: rowNum,
          partNumber: rawPartNumber,
          partName: rawPartName,
          category: rawCategory,
          description: rawDescription || undefined,
          defaultSellingPriceAed: isNaN(priceNum) ? 0 : priceNum,
          stockQuantity: isNaN(stockNum) ? 0 : stockNum,
          minimumStockQuantity: isNaN(minStockNum) ? 5 : minStockNum,
          imageUrl: rawImageUrl || undefined,
        });
      }

      setParsedRows(parsed);
      setErrors(errorList);
    } catch (err) {
      setErrors([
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

    if (!file.name.toLowerCase().endsWith('.xlsx')) {
      setErrors([{ rowNumber: 1, errorMessage: 'Invalid file format. Only Microsoft Excel (.xlsx) files are supported.' }]);
      setSelectedFile(file);
      return;
    }

    processWorkbook(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.xlsx')) {
      setErrors([{ rowNumber: 1, errorMessage: 'Invalid file format. Only Microsoft Excel (.xlsx) files are supported.' }]);
      setSelectedFile(file);
      return;
    }

    processWorkbook(file);
  };

  const handleImportSubmit = async () => {
    if (errors.length > 0 || parsedRows.length === 0) return;

    const res = await bulkImportMutation.mutateAsync({
      items: parsedRows,
    });

    if (res.success) {
      handleClose();
    } else if (res.errors && res.errors.length > 0) {
      setErrors(res.errors);
    }
  };

  const validRowsCount = parsedRows.length - new Set(errors.map((e) => e.rowNumber)).size;
  const duplicateErrorsCount = errors.filter((e) => e.errorMessage.toLowerCase().includes('already exists') || e.errorMessage.toLowerCase().includes('duplicate')).length;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={handleClose}
      title="Bulk Import Spare Parts Catalog"
      className="max-w-3xl"
    >
      <div className="space-y-5 pt-2">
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
              <Upload className="w-6 h-6 text-brand-orange" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">
                Click to upload or drag and drop Excel catalog spreadsheet
              </p>
              <p className="text-xs text-slate-500 pt-1">
                Supports official template <span className="font-mono font-semibold text-slate-700">.xlsx</span> files only
              </p>
            </div>
            <div className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  downloadSparePartsTemplate();
                }}
                className="text-xs font-bold text-slate-700 border-slate-300 hover:bg-white"
              >
                <Download className="w-3.5 h-3.5 mr-1 text-slate-500" /> Download Standard Template
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Selected File Card */}
            <div className="flex items-center justify-between p-3.5 bg-slate-100/90 rounded-lg border border-slate-200">
              <div className="flex items-center space-x-3 overflow-hidden">
                <FileSpreadsheet className="w-6 h-6 text-emerald-600 shrink-0" />
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 truncate">{selectedFile.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {(selectedFile.size / 1024).toFixed(1)} KB · {parsedRows.length} total row(s) detected
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={resetState}
                className="h-8 px-2 text-slate-500 hover:text-slate-800"
                title="Remove and select another file"
              >
                <X className="w-4 h-4 mr-1" /> Change File
              </Button>
            </div>

            {/* Analysis / Validation Status */}
            {isAnalyzing ? (
              <div className="p-8 text-center space-y-2">
                <Loader2 className="w-6 h-6 animate-spin text-brand-orange mx-auto" />
                <p className="text-xs font-bold text-slate-700">Analyzing spreadsheet and validating rows against database...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Metrics Summary Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Rows</span>
                    <span className="text-base font-extrabold text-slate-900">{parsedRows.length}</span>
                  </div>
                  <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase block">Valid Rows</span>
                    <span className="text-base font-extrabold text-emerald-700">{validRowsCount}</span>
                  </div>
                  <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg">
                    <span className="text-[10px] font-bold text-rose-700 uppercase block">Invalid Rows</span>
                    <span className="text-base font-extrabold text-rose-700">{errors.length > 0 ? errors.length : 0}</span>
                  </div>
                  <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg">
                    <span className="text-[10px] font-bold text-amber-700 uppercase block">Duplicates</span>
                    <span className="text-base font-extrabold text-amber-700">{duplicateErrorsCount}</span>
                  </div>
                </div>

                {/* Validation Results Display */}
                {errors.length > 0 ? (
                  <div className="space-y-2 border border-rose-200 bg-rose-50/50 rounded-lg p-3.5">
                    <div className="flex items-center space-x-2 text-rose-800 text-xs font-bold">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>
                        Validation Failed ({errors.length} issue{errors.length > 1 ? 's' : ''} found). All rows must be valid before import.
                      </span>
                    </div>
                    <div className="max-h-48 overflow-y-auto divide-y divide-rose-200/70 text-xs text-rose-900 pt-1">
                      {errors.map((err, idx) => (
                        <div key={idx} className="py-1.5 flex items-start justify-between space-x-2">
                          <span className="font-mono font-bold shrink-0">Row {err.rowNumber}:</span>
                          <span className="flex-1 font-medium text-slate-700">
                            {err.partNumber && <span className="font-mono font-semibold mr-1">[{err.partNumber}]</span>}
                            {err.errorMessage}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : parsedRows.length > 0 ? (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center space-x-2.5 text-emerald-800 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      All {parsedRows.length} spare part item(s) are valid and ready to be imported into the inventory catalog!
                    </span>
                  </div>
                ) : null}

                {/* Preview Table of First 5 Valid Rows */}
                {parsedRows.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                      Spreadsheet Preview (First {Math.min(5, parsedRows.length)} items)
                    </span>
                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase text-[10px]">
                          <tr>
                            <th className="py-2 px-3">Row</th>
                            <th className="py-2 px-3">Part #</th>
                            <th className="py-2 px-3">Part Name</th>
                            <th className="py-2 px-3">Category</th>
                            <th className="py-2 px-3 text-right">Price (AED)</th>
                            <th className="py-2 px-3 text-center">Stock</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {parsedRows.slice(0, 5).map((row, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/80">
                              <td className="py-1.5 px-3 font-mono text-slate-500">{row.rowNumber}</td>
                              <td className="py-1.5 px-3 font-mono font-bold text-slate-900">{row.partNumber}</td>
                              <td className="py-1.5 px-3 text-slate-800 truncate max-w-[180px]">{row.partName}</td>
                              <td className="py-1.5 px-3 text-slate-600">{row.category}</td>
                              <td className="py-1.5 px-3 text-right font-mono font-bold text-slate-900">
                                {row.defaultSellingPriceAed.toFixed(2)}
                              </td>
                              <td className="py-1.5 px-3 text-center font-mono">{row.stockQuantity}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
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
            onClick={handleImportSubmit}
            disabled={
              errors.length > 0 ||
              parsedRows.length === 0 ||
              isAnalyzing ||
              bulkImportMutation.isPending
            }
            className="bg-brand-orange hover:bg-[#CD832A] text-white font-bold cursor-pointer disabled:opacity-50"
          >
            {bulkImportMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin text-white" />
                <span>Importing {parsedRows.length} Parts...</span>
              </>
            ) : (
              <>
                <FileSpreadsheet className="w-4 h-4 mr-1.5" />
                <span>Confirm & Import {parsedRows.length > 0 ? `${parsedRows.length} Parts` : ''}</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
