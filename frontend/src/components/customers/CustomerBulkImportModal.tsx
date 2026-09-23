import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import {
  customerService,
  BulkCustomerImportRow,
  BulkCustomerImportPreviewResult,
  BulkCustomerImportExecuteResult,
} from '../../services/customerService';
import {
  UploadCloud,
  FileSpreadsheet,
  Download,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  Building,
  Check,
} from 'lucide-react';

interface CustomerBulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess?: () => void;
}

export function CustomerBulkImportModal({
  isOpen,
  onClose,
  onImportSuccess,
}: CustomerBulkImportModalProps) {
  const [step, setStep] = useState<'upload' | 'preview' | 'result'>('upload');
  const [fileName, setFileName] = useState<string>('');
  const [parsedRows, setParsedRows] = useState<BulkCustomerImportRow[]>([]);
  const [previewResult, setPreviewResult] = useState<BulkCustomerImportPreviewResult | null>(null);
  const [executeResult, setExecuteResult] = useState<BulkCustomerImportExecuteResult | null>(null);
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetState = () => {
    setStep('upload');
    setFileName('');
    setParsedRows([]);
    setPreviewResult(null);
    setExecuteResult(null);
    setIsValidating(false);
    setIsImporting(false);
    setErrorMessage(null);
    setIsDragging(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  // Generate and download template
  const handleDownloadTemplate = (format: 'xlsx' | 'csv') => {
    const templateData = [
      {
        'Customer Name': 'Ahmed Al-Mansoori',
        'Company Name': 'Apex Facilities Management',
        'Phone': '+971 50 123 4567',
        'Email': 'ahmed@apexfacilities.ae',
        'Facility / Location Name': 'Apex HQ - Business Bay',
        'Address': 'Level 12 Apex Tower, Marasi Drive',
        'City': 'Dubai',
        'Emirate': 'Dubai',
        'Notes': 'Commercial laundry contract with 6 heavy washers',
      },
      {
        'Customer Name': 'Suresh Patel',
        'Company Name': 'Crystal Dry Cleaners',
        'Phone': '+971 55 987 6543',
        'Email': 'suresh@crystaldryclean.com',
        'Facility / Location Name': 'Main Plant',
        'Address': 'Warehouse 4, Al Quoz Industrial 3',
        'City': 'Dubai',
        'Emirate': 'Dubai',
        'Notes': 'Emergency boiler and steam line maintenance contact',
      },
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    ws['!cols'] = [
      { wch: 22 }, // Customer Name
      { wch: 28 }, // Company Name
      { wch: 18 }, // Phone
      { wch: 26 }, // Email
      { wch: 26 }, // Facility / Location Name
      { wch: 35 }, // Address
      { wch: 14 }, // City
      { wch: 14 }, // Emirate
      { wch: 35 }, // Notes
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Customers Template');

    if (format === 'xlsx') {
      XLSX.writeFile(wb, 'magnavolt_customer_import_template.xlsx');
    } else {
      XLSX.writeFile(wb, 'magnavolt_customer_import_template.csv');
    }
  };

  // Parse file into structured rows
  const processFile = async (file: File) => {
    setErrorMessage(null);
    setFileName(file.name);
    setIsValidating(true);

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        throw new Error('The uploaded spreadsheet does not contain any sheets.');
      }

      const worksheet = workbook.Sheets[firstSheetName];
      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });

      if (rawRows.length === 0) {
        throw new Error('The spreadsheet contains no data rows.');
      }

      // Map headers flexibly
      const normalizedRows: BulkCustomerImportRow[] = rawRows.map((raw) => {
        const getVal = (...keys: string[]): string => {
          for (const key of keys) {
            for (const [k, v] of Object.entries(raw)) {
              if (k.trim().toLowerCase() === key.trim().toLowerCase()) {
                return String(v ?? '').trim();
              }
            }
          }
          return '';
        };

        return {
          customerName: getVal('Customer Name', 'Customer', 'Full Name', 'Name', 'Contact Name') || undefined,
          companyName: getVal('Company Name', 'Company', 'Business Name', 'Client') || undefined,
          phone: getVal('Phone', 'Phone Number', 'Mobile', 'Mobile Number', 'Contact Phone') || undefined,
          email: getVal('Email', 'Email Address', 'Contact Email') || undefined,
          facilityLocationName: getVal('Facility / Location Name', 'Location Name', 'Facility', 'Branch', 'Site Name') || undefined,
          address: getVal('Address', 'Street Address', 'Location Address') || undefined,
          city: getVal('City') || undefined,
          emirate: getVal('Emirate', 'State', 'Area') || undefined,
          notes: getVal('Additional Notes', 'Notes', 'Remarks', 'Description') || undefined,
        };
      });

      // Filter out completely blank rows
      const nonEmptyRows = normalizedRows.filter(
        (r) => r.customerName || r.companyName || r.phone || r.email || r.address
      );

      if (nonEmptyRows.length === 0) {
        throw new Error('All rows in the spreadsheet are empty.');
      }

      setParsedRows(nonEmptyRows);

      // Call backend preview endpoint for server-side validation and duplicate checking
      const preview = await customerService.previewBulkImport({ rows: nonEmptyRows });
      setPreviewResult(preview);
      setStep('preview');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to parse the uploaded file.';
      setErrorMessage(msg);
    } finally {
      setIsValidating(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  // Execute import
  const handleConfirmImport = async () => {
    if (!parsedRows.length) return;
    setIsImporting(true);
    setErrorMessage(null);

    try {
      const result = await customerService.executeBulkImport({ rows: parsedRows });
      setExecuteResult(result);
      setStep('result');
      if (onImportSuccess) {
        onImportSuccess();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An error occurred while executing the import.';
      setErrorMessage(msg);
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={handleClose}
      title="Bulk Commercial Customer Import"
      className="max-w-4xl"
    >
      <div className="space-y-5">
        {/* Error Alert if any */}
        {errorMessage && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-2.5 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{errorMessage}</div>
          </div>
        )}

        {/* STEP 1: UPLOAD & TEMPLATE */}
        {step === 'upload' && (
          <div className="space-y-4">
            {/* Step info banner */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Step 1: Download Standard Template
                </h4>
                <p className="text-[11px] text-slate-500">
                  Fill in your customer records using the pre-formatted columns. Required: Customer Name or Company Name, and Phone.
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownloadTemplate('xlsx')}
                  className="text-xs font-semibold flex items-center space-x-1.5 border-slate-300 text-slate-700 hover:bg-slate-100"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Download Excel (.xlsx)</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownloadTemplate('csv')}
                  className="text-xs font-semibold flex items-center space-x-1.5 border-slate-300 text-slate-700 hover:bg-slate-100"
                >
                  <Download className="w-3.5 h-3.5 text-blue-600" />
                  <span>Download CSV</span>
                </Button>
              </div>
            </div>

            {/* Drag & Drop Upload Zone */}
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 ${
                isDragging
                  ? 'border-brand-orange bg-orange-50/50 scale-[1.01]'
                  : 'border-slate-300 hover:border-slate-400 bg-white'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex flex-col items-center justify-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-brand-orange">
                  {isValidating ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <UploadCloud className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    {isValidating
                      ? 'Analyzing and validating rows with backend...'
                      : 'Click to upload or drag & drop customer file'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Supports Microsoft Excel (.xlsx, .xls) and Comma-Separated Values (.csv)
                  </p>
                </div>
              </div>
            </div>

            {/* Validation Rules Card */}
            <div className="p-4 bg-amber-50/60 border border-amber-200/80 rounded-xl text-xs space-y-2 text-slate-700">
              <div className="font-bold text-amber-900 flex items-center space-x-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Validation & Safety Rules</span>
              </div>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-600">
                <li>Every row must contain at least a Customer Name or a Company Name, plus a valid UAE Phone Number.</li>
                <li>Rows with duplicate phones within the file or existing in the database will be flagged and safely skipped.</li>
                <li>Matching company names will be linked automatically without creating duplicate company accounts.</li>
                <li>Imported customers become instantly active and available for Standard Service and Quick Fix service tickets.</li>
              </ul>
            </div>
          </div>
        )}

        {/* STEP 2: PREVIEW TABLE & AUDIT STATS */}
        {step === 'preview' && previewResult && (
          <div className="space-y-4">
            {/* Stats Header */}
            <div className="grid grid-cols-4 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Total Rows
                </div>
                <div className="text-xl font-bold text-slate-900 mt-0.5">
                  {previewResult.totalRows}
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Ready to Import
                </div>
                <div className="text-xl font-bold text-emerald-800 mt-0.5">
                  {previewResult.readyCount}
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-center">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                  Existing / Skipped
                </div>
                <div className="text-xl font-bold text-amber-800 mt-0.5">
                  {previewResult.existingCount}
                </div>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-center">
                <div className="text-[10px] font-bold uppercase tracking-wider text-red-700">
                  Validation Errors
                </div>
                <div className="text-xl font-bold text-red-800 mt-0.5">
                  {previewResult.errorCount}
                </div>
              </div>
            </div>

            {/* Preview Ledger */}
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-brand-orange" />
                  <span>File: {fileName}</span>
                </div>
                <span className="text-[11px] text-slate-500">
                  Showing all {previewResult.rows.length} rows for admin verification
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200 sticky top-0 z-10">
                    <tr>
                      <th className="py-2.5 px-3 w-12 text-center">#</th>
                      <th className="py-2.5 px-3">Customer Name</th>
                      <th className="py-2.5 px-3">Company</th>
                      <th className="py-2.5 px-3">Phone</th>
                      <th className="py-2.5 px-3">Facility / Location</th>
                      <th className="py-2.5 px-3 text-center w-28">Status</th>
                      <th className="py-2.5 px-3">Details / Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {previewResult.rows.map((row) => (
                      <tr
                        key={row.rowNumber}
                        className={
                          row.status === 'READY'
                            ? 'bg-emerald-50/20 hover:bg-emerald-50/40'
                            : row.status === 'EXISTS'
                            ? 'bg-amber-50/20 hover:bg-amber-50/40'
                            : 'bg-red-50/20 hover:bg-red-50/40'
                        }
                      >
                        <td className="py-2 px-3 text-center font-bold text-slate-400">
                          {row.rowNumber}
                        </td>
                        <td className="py-2 px-3 font-semibold text-slate-900">
                          {row.customerName || <span className="text-slate-300 italic">—</span>}
                        </td>
                        <td className="py-2 px-3">
                          {row.companyName ? (
                            <span className="flex items-center space-x-1 text-slate-800">
                              <Building className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{row.companyName}</span>
                            </span>
                          ) : (
                            <span className="text-slate-300 italic">—</span>
                          )}
                        </td>
                        <td className="py-2 px-3 font-mono text-[11px]">
                          {row.phone || <span className="text-slate-300 italic">—</span>}
                        </td>
                        <td className="py-2 px-3 text-slate-600 text-[11px]">
                          {row.locationName || <span className="text-slate-300 italic">—</span>}
                        </td>
                        <td className="py-2 px-3 text-center">
                          {row.status === 'READY' ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                              READY
                            </span>
                          ) : row.status === 'EXISTS' ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                              <AlertTriangle className="w-3 h-3 mr-1 text-amber-600" />
                              EXISTS
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800">
                              <XCircle className="w-3 h-3 mr-1 text-red-600" />
                              ERROR
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-[11px] text-slate-500">
                          {row.message}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep('upload')}
                disabled={isImporting}
                className="text-xs font-semibold"
              >
                Choose Different File
              </Button>

              <div className="flex items-center space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  disabled={isImporting}
                  className="text-xs"
                >
                  Cancel
                </Button>

                <Button
                  type="button"
                  onClick={handleConfirmImport}
                  disabled={previewResult.readyCount === 0 || isImporting}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg shadow-sm flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isImporting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-1 animate-spin text-white" />
                      <span>Importing {previewResult.readyCount} Records...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-1 text-white" />
                      <span>Confirm & Import ({previewResult.readyCount} Ready)</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: RESULT REPORT */}
        {step === 'result' && executeResult && (
          <div className="space-y-4 py-2">
            <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Bulk Import Execution Completed
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Customer records have been processed and saved into the Magnavolt directory.
                </p>
              </div>

              {/* Counts */}
              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto pt-2">
                <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    Imported
                  </div>
                  <div className="text-xl font-bold text-emerald-800 mt-0.5">
                    {executeResult.totalImported}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                    Skipped
                  </div>
                  <div className="text-xl font-bold text-amber-800 mt-0.5">
                    {executeResult.totalSkipped}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-red-700">
                    Failed
                  </div>
                  <div className="text-xl font-bold text-red-800 mt-0.5">
                    {executeResult.errorsCount}
                  </div>
                </div>
              </div>

              {/* Execution Messages / Audit Log */}
              {executeResult.messages && executeResult.messages.length > 0 && (
                <div className="mt-4 text-left max-h-40 overflow-y-auto bg-white border border-slate-200 rounded-xl p-3 text-[11px] font-mono text-slate-600 space-y-1">
                  {executeResult.messages.map((msg, idx) => (
                    <div key={idx} className="flex items-center space-x-1.5">
                      <span className="text-slate-400">•</span>
                      <span>{msg}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="button"
                onClick={handleClose}
                className="bg-brand-navy hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider px-6 py-2.5 rounded-lg shadow-sm"
              >
                Close & Refresh Directory
              </Button>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
}
