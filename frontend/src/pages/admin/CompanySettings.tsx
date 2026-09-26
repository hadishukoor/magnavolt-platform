import React, { useState, useEffect } from 'react';
import {
  Building2,
  Landmark,
  Briefcase,
  UserCheck,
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
  const [activeTab, setActiveTab] = useState<'profile' | 'banking' | 'commercial' | 'identity'>('profile');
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 text-magnavolt-accent shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Company Settings</h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-snug">Master company profile, banking remittance details, commercial defaults, and signatory identities</p>
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full md:w-auto min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-50"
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
        <div className="bg-white p-2.5 sm:p-3 rounded-2xl border border-slate-200/80 shadow-sm h-fit space-y-1.5">
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full min-h-[44px] flex items-center gap-3 px-4 py-2.5 sm:py-3 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'profile'
                ? 'bg-slate-900 text-magnavolt-accent font-semibold shadow-sm'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-5 h-5 shrink-0" />
            <span>Company Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('banking')}
            className={`w-full min-h-[44px] flex items-center gap-3 px-4 py-2.5 sm:py-3 rounded-xl font-medium text-sm transition-all ${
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
            className={`w-full min-h-[44px] flex items-center gap-3 px-4 py-2.5 sm:py-3 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'commercial'
                ? 'bg-slate-900 text-magnavolt-accent font-semibold shadow-sm'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-5 h-5 shrink-0" />
            <span>Commercial Settings</span>
          </button>

          <button
            onClick={() => setActiveTab('identity')}
            className={`w-full min-h-[44px] flex items-center gap-3 px-4 py-2.5 sm:py-3 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'identity'
                ? 'bg-slate-900 text-magnavolt-accent font-semibold shadow-sm'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-5 h-5 shrink-0" />
            <span>Document & Signatory</span>
          </button>
        </div>

        {/* Tab Content Panel */}
        <div className="lg:col-span-3 bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
          {/* TAB 1: Company Profile */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Company Profile</h2>
                <p className="text-xs text-slate-500">Legal entity information and contact details</p>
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
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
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
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Tax Registration Number (TRN)
                  </label>
                  <input
                    type="text"
                    value={settings.trnNumber || ''}
                    placeholder="Not registered (Pending FTA issuance)"
                    onChange={(e) => setSettings({ ...settings, trnNumber: e.target.value })}
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                  <p className="mt-1 text-[11px] text-slate-400">
                    MAGNAVOLT does not currently have a TRN. TRN will be populated once officially issued by FTA.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={settings.contactPhone}
                    onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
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
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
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
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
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
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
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
                    className="w-full min-w-0 min-h-[80px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Banking Details */}
          {activeTab === 'banking' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Banking & Remittance Details</h2>
                <p className="text-xs text-slate-500">Official corporate bank account details displayed on quotations, invoices, and payment remittances</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    value={settings.bankName || ''}
                    onChange={(e) => setSettings({ ...settings, bankName: e.target.value })}
                    placeholder="RAK Bank"
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Account Name (Beneficiary)
                  </label>
                  <input
                    type="text"
                    value={settings.bankAccountName || ''}
                    onChange={(e) => setSettings({ ...settings, bankAccountName: e.target.value })}
                    placeholder="Magnavolt Technical Services LLC - S.P.C"
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Account Number
                  </label>
                  <input
                    type="text"
                    value={settings.bankAccountNumber || ''}
                    onChange={(e) => setSettings({ ...settings, bankAccountNumber: e.target.value })}
                    placeholder="0393735724001"
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    IBAN (International Bank Account Number)
                  </label>
                  <input
                    type="text"
                    value={settings.iban || ''}
                    onChange={(e) => setSettings({ ...settings, iban: e.target.value })}
                    placeholder="AE100400000039375724001"
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Bank Branch
                  </label>
                  <input
                    type="text"
                    value={settings.bankBranch || ''}
                    onChange={(e) => setSettings({ ...settings, bankBranch: e.target.value })}
                    placeholder="Mussaffah, Abu Dhabi"
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    SWIFT / BIC Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={settings.swiftCode || ''}
                    onChange={(e) => setSettings({ ...settings, swiftCode: e.target.value })}
                    placeholder="Optional SWIFT code"
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium font-mono"
                  />
                </div>

                <div className="md:col-span-2 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 space-y-1">
                  <span className="font-semibold text-slate-800 block">Currency & Settlement Policy:</span>
                  <p>Settlement Currency is configured as <span className="font-bold text-slate-900">{settings.defaultCurrency || 'AED'}</span> (configured in Commercial Settings). These details are dynamically rendered across official Quotations, Invoices, Statements of Account, and client remittances.</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Commercial Settings */}
          {activeTab === 'commercial' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Commercial Defaults</h2>
                <p className="text-xs text-slate-500">Default commercial parameters inherited automatically by new Quotations and Invoices</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Payment Terms Presets */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Default Payment Terms
                  </label>
                  <select
                    value={selectedTermPreset}
                    onChange={(e) => setSelectedTermPreset(e.target.value)}
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium bg-white"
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
                      className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Default Warranty Duration Number
                  </label>
                  <input
                    type="number"
                    value={settings.defaultWarrantyDuration}
                    onChange={(e) => setSettings({ ...settings, defaultWarrantyDuration: parseInt(e.target.value) || 90 })}
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Default Warranty Time Unit
                  </label>
                  <select
                    value={settings.defaultWarrantyUnit}
                    onChange={(e) => setSettings({ ...settings, defaultWarrantyUnit: e.target.value })}
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium bg-white"
                  >
                    <option value="Days">Days</option>
                    <option value="Months">Months</option>
                    <option value="Years">Years</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Default Warranty Description
                  </label>
                  <input
                    type="text"
                    value={settings.defaultWarrantyDescription}
                    onChange={(e) => setSettings({ ...settings, defaultWarrantyDescription: e.target.value })}
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Default Document Footer Text
                  </label>
                  <input
                    type="text"
                    value={settings.defaultFooterText}
                    onChange={(e) => setSettings({ ...settings, defaultFooterText: e.target.value })}
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Management & Document Identity */}
          {activeTab === 'identity' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Management & Document Identity</h2>
                <p className="text-xs text-slate-500">Configure corporate leadership identities and designate the authorized signatory for official Quotations and Invoices.</p>
              </div>

              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 text-amber-900 text-xs leading-relaxed space-y-1">
                <span className="font-bold flex items-center gap-1.5 text-amber-950">
                  <UserCheck className="w-4 h-4" /> Immutable Document Snapshot Policy
                </span>
                <p>
                  When quotations and invoices are issued, the active signatory name and designation configured here are captured as permanent historical snapshots. Updating these settings will not alter historical or finalized commercial records.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Owner / Managing Director Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Managing Director Full Name"
                    value={settings.ownerName || ''}
                    onChange={(e) => setSettings({ ...settings, ownerName: e.target.value })}
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Owner Official Designation
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Managing Director & Owner"
                    value={settings.ownerDesignation || ''}
                    onChange={(e) => setSettings({ ...settings, ownerDesignation: e.target.value })}
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    General Manager Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. General Manager Full Name"
                    value={settings.managerName || ''}
                    onChange={(e) => setSettings({ ...settings, managerName: e.target.value })}
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Manager Official Designation
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Operations & General Manager"
                    value={settings.managerDesignation || ''}
                    onChange={(e) => setSettings({ ...settings, managerDesignation: e.target.value })}
                    className="w-full min-w-0 min-h-[42px] px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm font-medium"
                  />
                </div>

                <div className="md:col-span-2 pt-2 border-t border-slate-200">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Authorized Document Signatory
                  </label>
                  <p className="text-xs text-slate-500 mb-3">
                    Choose which management identity appears in the "Authorized Signatory" footer of Quotation and Invoice documents:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all min-h-[56px] ${
                      (settings.documentSignatory || 'Owner') === 'Owner'
                        ? 'border-slate-900 bg-slate-900/5 text-slate-900 font-semibold ring-1 ring-slate-900'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}>
                      <input
                        type="radio"
                        name="documentSignatory"
                        value="Owner"
                        checked={(settings.documentSignatory || 'Owner') === 'Owner'}
                        onChange={() => setSettings({ ...settings, documentSignatory: 'Owner' })}
                        className="w-4 h-4 text-slate-900 focus:ring-slate-900"
                      />
                      <div>
                        <div className="text-sm font-bold">Owner / Managing Director</div>
                        <div className="text-xs text-slate-500 font-normal">
                          {settings.ownerName ? `${settings.ownerName} (${settings.ownerDesignation || 'Managing Director'})` : 'Sign as Owner'}
                        </div>
                      </div>
                    </label>

                    <label className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all min-h-[56px] ${
                      settings.documentSignatory === 'Manager'
                        ? 'border-slate-900 bg-slate-900/5 text-slate-900 font-semibold ring-1 ring-slate-900'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}>
                      <input
                        type="radio"
                        name="documentSignatory"
                        value="Manager"
                        checked={settings.documentSignatory === 'Manager'}
                        onChange={() => setSettings({ ...settings, documentSignatory: 'Manager' })}
                        className="w-4 h-4 text-slate-900 focus:ring-slate-900"
                      />
                      <div>
                        <div className="text-sm font-bold">General Manager</div>
                        <div className="text-xs text-slate-500 font-normal">
                          {settings.managerName ? `${settings.managerName} (${settings.managerDesignation || 'General Manager'})` : 'Sign as Manager'}
                        </div>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanySettingsPage;
