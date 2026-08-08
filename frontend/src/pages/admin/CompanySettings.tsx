import React, { useState, useEffect } from 'react';
import {
  Building2,
  Palette,
  Landmark,
  Briefcase,
  FileText,
  Users,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { companyService } from '../../services/company.service';
import { CompanySettings as CompanySettingsType } from '../../types/company.types';

const PAYMENT_TERMS_PRESETS = [
  'Immediate',
  'Net 7 Days',
  'Net 15 Days',
  'Net 30 Days',
  'Net 45 Days',
  'Net 60 Days',
  'Custom'
];

export const CompanySettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'profile' | 'branding' | 'banking' | 'commercial' | 'templates' | 'users'>('profile');
  const [settings, setSettings] = useState<CompanySettingsType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Custom Payment Terms state
  const [selectedTermPreset, setSelectedTermPreset] = useState<string>('Net 30 Days');
  const [customTermText, setCustomTermText] = useState<string>('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const data = await companyService.getSettings();
      setSettings(data);

      if (PAYMENT_TERMS_PRESETS.includes(data.defaultPaymentTerms)) {
        setSelectedTermPreset(data.defaultPaymentTerms);
      } else {
        setSelectedTermPreset('Custom');
        setCustomTermText(data.defaultPaymentTerms);
      }
    } catch {
      showToast('Failed to load company settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);

    const finalPaymentTerms = selectedTermPreset === 'Custom' ? customTermText : selectedTermPreset;

    const payload: CompanySettingsType = {
      ...settings,
      defaultPaymentTerms: finalPaymentTerms
    };

    try {
      const updated = await companyService.updateSettings(payload);
      setSettings(updated);
      showToast('Company Settings updated successfully!', 'success');
    } catch {
      showToast('Failed to update Company Settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-slate-900 animate-spin" />
        <span className="ml-3 text-slate-600 font-medium">Loading Company Settings...</span>
      </div>
    );
  }

  if (!settings) return null;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Toast Notification */}
      {toast && (
        <div className={`p-4 rounded-xl shadow-lg flex items-center gap-3 text-white transition-all ${
          toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'
        }`}>
          {toast.type === 'success' ? (
            <CheckCircle className="w-6 h-6 shrink-0" />
          ) : (
            <AlertCircle className="w-6 h-6 shrink-0" />
          )}
          <span className="font-medium text-sm">{toast.message}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 text-magnavolt-accent">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">System & Company Settings</h1>
              <p className="text-sm text-slate-500">Master configuration, corporate identity, banking remittance, & commercial defaults</p>
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-50"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving Changes...
            </>
          ) : (
            'Save All Settings'
          )}
        </button>
      </div>

      {/* Tabs Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Tabs Nav */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm h-fit space-y-1">
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'profile'
                ? 'bg-slate-900 text-magnavolt-accent font-semibold shadow-sm'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-5 h-5 shrink-0" />
            <span>Company Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('branding')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'branding'
                ? 'bg-slate-900 text-magnavolt-accent font-semibold shadow-sm'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Palette className="w-5 h-5 shrink-0" />
            <span>Branding & Logo</span>
          </button>

          <button
            onClick={() => setActiveTab('banking')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'banking'
                ? 'bg-slate-900 text-magnavolt-accent font-semibold shadow-sm'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Landmark className="w-5 h-5 shrink-0" />
            <span>Banking Details</span>
          </button>

          <button
            onClick={() => setActiveTab('commercial')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'commercial'
                ? 'bg-slate-900 text-magnavolt-accent font-semibold shadow-sm'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-5 h-5 shrink-0" />
            <span>Commercial Settings</span>
          </button>

          <button
            onClick={() => setActiveTab('templates')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'templates'
                ? 'bg-slate-900 text-magnavolt-accent font-semibold shadow-sm'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <FileText className="w-5 h-5 shrink-0" />
            <span>Document Templates</span>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'users'
                ? 'bg-slate-900 text-magnavolt-accent font-semibold shadow-sm'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Users className="w-5 h-5 shrink-0" />
            <span>Users & Roles</span>
          </button>
        </div>

        {/* Tab Content Panel */}
        <div className="lg:col-span-3 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
          {/* TAB 1: Company Profile */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Corporate Legal Profile</h2>
                <p className="text-xs text-slate-500">Legal entity information registered with UAE DED and FTA</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Legal Company Name
                  </label>
                  <input
                    type="text"
                    value={settings.companyName}
                    onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Trade License Number
                  </label>
                  <input
                    type="text"
                    value={settings.tradeLicenseNumber}
                    onChange={(e) => setSettings({ ...settings, tradeLicenseNumber: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Tax Registration Number (TRN)
                  </label>
                  <input
                    type="text"
                    value={settings.trnNumber}
                    onChange={(e) => setSettings({ ...settings, trnNumber: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={settings.contactPhone}
                    onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Official Website URL
                  </label>
                  <input
                    type="text"
                    value={settings.website}
                    onChange={(e) => setSettings({ ...settings, website: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Emirate / City
                  </label>
                  <input
                    type="text"
                    value={settings.city}
                    onChange={(e) => setSettings({ ...settings, city: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Registered Physical Address
                  </label>
                  <textarea
                    rows={2}
                    value={settings.address}
                    onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Branding & Logo */}
          {activeTab === 'branding' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Corporate Branding & Logo Assets</h2>
                <p className="text-xs text-slate-500">Master logo asset path consumed across Web Previewers, Header, Sidebar, and QuestPDF Documents</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Master Logo Asset Path / URL
                  </label>
                  <input
                    type="text"
                    value={settings.logoUrl}
                    onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Default path: <code className="bg-slate-100 px-2 py-0.5 rounded text-slate-800">assets/logo/primary/primary.png</code>
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-slate-900 text-white flex flex-col items-center justify-center text-center space-y-3">
                  <span className="text-xs font-semibold text-magnavolt-accent uppercase tracking-wider">Live Brand Preview</span>
                  <img
                    src="/assets/logo/primary/primary.png"
                    alt="MAGNAVOLT Corporate Logo"
                    className="h-14 object-contain"
                  />
                  <span className="text-xs text-slate-400">MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Banking Details */}
          {activeTab === 'banking' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Corporate Banking & Remittance Details</h2>
                <p className="text-xs text-slate-500">Master UAE corporate bank account details rendered on all commercial invoices and payment instructions</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Bank Institution Name
                  </label>
                  <input
                    type="text"
                    value={settings.bankName}
                    onChange={(e) => setSettings({ ...settings, bankName: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Account Beneficiary Name
                  </label>
                  <input
                    type="text"
                    value={settings.bankAccountName}
                    onChange={(e) => setSettings({ ...settings, bankAccountName: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    IBAN (International Bank Account Number)
                  </label>
                  <input
                    type="text"
                    value={settings.iban}
                    onChange={(e) => setSettings({ ...settings, iban: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    SWIFT / BIC Code
                  </label>
                  <input
                    type="text"
                    value={settings.swiftCode}
                    onChange={(e) => setSettings({ ...settings, swiftCode: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Commercial Settings */}
          {activeTab === 'commercial' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Commercial & Operational Defaults</h2>
                <p className="text-xs text-slate-500">Default commercial terms inherited automatically by new Quotations and Invoices</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Payment Terms Presets */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Default Payment Terms Preset
                  </label>
                  <select
                    value={selectedTermPreset}
                    onChange={(e) => setSelectedTermPreset(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium bg-white"
                  >
                    {PAYMENT_TERMS_PRESETS.map((preset) => (
                      <option key={preset} value={preset}>{preset}</option>
                    ))}
                  </select>
                </div>

                {selectedTermPreset === 'Custom' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Custom Payment Terms
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 50% Advance, 50% Upon Delivery"
                      value={customTermText}
                      onChange={(e) => setCustomTermText(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Default Currency
                  </label>
                  <input
                    type="text"
                    value={settings.defaultCurrency}
                    onChange={(e) => setSettings({ ...settings, defaultCurrency: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium uppercase"
                  />
                </div>

                {/* Structured Warranty */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Warranty Duration Number
                  </label>
                  <input
                    type="number"
                    value={settings.defaultWarrantyDuration}
                    onChange={(e) => setSettings({ ...settings, defaultWarrantyDuration: parseInt(e.target.value) || 90 })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Warranty Time Unit
                  </label>
                  <select
                    value={settings.defaultWarrantyUnit}
                    onChange={(e) => setSettings({ ...settings, defaultWarrantyUnit: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium bg-white"
                  >
                    <option value="Days">Days</option>
                    <option value="Months">Months</option>
                    <option value="Years">Years</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Warranty Detailed Description
                  </label>
                  <input
                    type="text"
                    value={settings.defaultWarrantyDescription}
                    onChange={(e) => setSettings({ ...settings, defaultWarrantyDescription: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Default Quotation Document Footer Text
                  </label>
                  <input
                    type="text"
                    value={settings.quotationFooterText}
                    onChange={(e) => setSettings({ ...settings, quotationFooterText: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Default Invoice Tax Document Footer Text
                  </label>
                  <input
                    type="text"
                    value={settings.invoiceFooterText}
                    onChange={(e) => setSettings({ ...settings, invoiceFooterText: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Document Templates */}
          {activeTab === 'templates' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Commercial Document Templates & QuestPDF Governance</h2>
                <p className="text-xs text-slate-500">Overview of 1:1 synchronized QuestPDF generators and HTML previewers</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <span className="text-xs font-semibold text-[#DE9843] uppercase tracking-wider">Quotation PDF Template</span>
                  <h3 className="text-base font-bold text-slate-900">Enterprise Commercial Quotation</h3>
                  <p className="text-xs text-slate-600">Features dark navy corporate header, gold accents, scope summary, line item table, payment terms, and 3-stage signatory authorization blocks.</p>
                </div>

                <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <span className="text-xs font-semibold text-[#DE9843] uppercase tracking-wider">Invoice PDF Template</span>
                  <h3 className="text-base font-bold text-slate-900">Commercial Tax Invoice Snapshot</h3>
                  <p className="text-xs text-slate-600">Features permanent snapshot data, banking remittance details (with optional custom override), due date, and payment status indicators.</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: Users & Roles */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Users, Roles & Permission Governance</h2>
                <p className="text-xs text-slate-500">Manage administrative roles and access control boundaries</p>
              </div>

              <div className="p-8 rounded-2xl border border-dashed border-slate-300 text-center space-y-3 bg-slate-50">
                <Users className="w-10 h-10 text-slate-400 mx-auto" />
                <h3 className="text-base font-bold text-slate-800">Role-Based Access Control Active</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Administrator users (`Role: Admin`) have full access to manage Company Settings, create/edit Quotations and Invoices, and manage Staff directories.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanySettingsPage;
