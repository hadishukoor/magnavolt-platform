import { useState, useEffect } from 'react';
import { useCustomerDetail, useUpdateCustomer } from '../../features/customers/hooks/useCustomers';
import { CustomerDetailDto, UpdateCustomerPayload } from '../../types/customer.types';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { User, Building, Phone, Mail, MapPin, Save } from 'lucide-react';

interface EditCustomerModalProps {
  customerId: number | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (customer: CustomerDetailDto) => void;
}

export function EditCustomerModal({
  customerId,
  isOpen,
  onClose,
  onSuccess,
}: EditCustomerModalProps) {
  const { data: customer, isLoading } = useCustomerDetail(
    customerId ?? 0,
    isOpen && !!customerId
  );

  const updateCustomerMutation = useUpdateCustomer();

  const [formData, setFormData] = useState<UpdateCustomerPayload>({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    companyName: '',
    trnNumber: '',
    tradeLicenseNumber: '',
    primaryAddress: '',
    primaryArea: '',
    primaryCity: 'Dubai',
    primaryLandmarkNotes: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (customer && isOpen) {
      const primaryLoc = customer.locations.find((l) => l.isPrimary) || customer.locations[0];
      setFormData({
        firstName: customer.firstName || '',
        lastName: customer.lastName || '',
        phone: customer.phone || '',
        email: customer.email || '',
        companyId: customer.companyId,
        companyName: customer.companyName || '',
        trnNumber: customer.trnNumber || '',
        tradeLicenseNumber: customer.tradeLicenseNumber || '',
        primaryAddress: primaryLoc?.address || customer.companyAddress || '',
        primaryArea: primaryLoc?.area || customer.primaryArea || '',
        primaryCity: primaryLoc?.city || customer.primaryCity || 'Dubai',
        primaryLandmarkNotes: primaryLoc?.landmarkNotes || '',
      });
      setFormErrors({});
    }
  }, [customer, isOpen]);

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!formData.firstName.trim()) {
      errors.firstName = 'First name is required.';
    }
    const cleanPhone = (formData.phone || '').replace(/[^\d+]/g, '');
    if (!cleanPhone || cleanPhone.length < 7) {
      errors.phone = 'Valid contact phone number with at least 7 digits is required.';
    }
    if (formData.email && (!formData.email.includes('@') || !formData.email.includes('.'))) {
      errors.email = 'Please enter a valid email address.';
    }
    if (formData.trnNumber && formData.trnNumber.trim().length > 0 && formData.trnNumber.trim().length !== 15) {
      errors.trnNumber = 'UAE TRN must be exactly 15 digits.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !customerId) return;

    try {
      const updated = await updateCustomerMutation.mutateAsync({
        id: customerId,
        payload: {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName?.trim() || '',
          phone: formData.phone.trim(),
          email: formData.email?.trim() || undefined,
          companyId: formData.companyId,
          companyName: formData.companyName?.trim() || undefined,
          trnNumber: formData.trnNumber?.trim() || undefined,
          tradeLicenseNumber: formData.tradeLicenseNumber?.trim() || undefined,
          primaryAddress: formData.primaryAddress?.trim() || undefined,
          primaryArea: formData.primaryArea?.trim() || undefined,
          primaryCity: formData.primaryCity?.trim() || 'Dubai',
          primaryLandmarkNotes: formData.primaryLandmarkNotes?.trim() || undefined,
        },
      });

      if (onSuccess) onSuccess(updated);
      onClose();
    } catch {
      // Error handled by mutation hook toast
    }
  };

  if (!isOpen || !customerId) return null;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Commercial Customer Account"
      className="max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      {isLoading ? (
        <div className="p-8 text-center text-xs text-slate-500 space-y-2">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#E09C47]"></div>
          <p className="font-semibold text-slate-600">Loading customer information...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5 text-xs">
          {/* Section 1: Contact Person */}
          <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-4 space-y-3">
            <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs uppercase tracking-wider pb-1 border-b border-slate-200">
              <User className="w-3.5 h-3.5 text-[#E09C47]" />
              <span>Contact Person Details</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  First Name <span className="text-red-500">*</span>
                </label>
                <Input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="e.g. Ahmed"
                  className={formErrors.firstName ? 'border-red-500' : ''}
                />
                {formErrors.firstName && (
                  <p className="text-red-500 text-[11px] mt-0.5">{formErrors.firstName}</p>
                )}
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Last Name</label>
                <Input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  placeholder="e.g. Al-Mansoori"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Contact Phone <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <Input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+971 50 123 4567"
                    className={`pl-8 ${formErrors.phone ? 'border-red-500' : ''}`}
                  />
                </div>
                {formErrors.phone && (
                  <p className="text-red-500 text-[11px] mt-0.5">{formErrors.phone}</p>
                )}
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="contact@company.ae"
                    className={`pl-8 ${formErrors.email ? 'border-red-500' : ''}`}
                  />
                </div>
                {formErrors.email && (
                  <p className="text-red-500 text-[11px] mt-0.5">{formErrors.email}</p>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Company Affiliation */}
          <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-4 space-y-3">
            <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs uppercase tracking-wider pb-1 border-b border-slate-200">
              <Building className="w-3.5 h-3.5 text-[#E09C47]" />
              <span>Commercial Company Affiliation (Optional)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-slate-700 font-bold mb-1">Company / Facility Name</label>
                <Input
                  type="text"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  placeholder="e.g. Apex Hospitality Laundry LLC"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">TRN (Tax Registration Number)</label>
                <Input
                  type="text"
                  value={formData.trnNumber}
                  onChange={(e) => setFormData({ ...formData, trnNumber: e.target.value })}
                  placeholder="100XXXXXXXXX003 (15 digits)"
                  maxLength={15}
                  className={formErrors.trnNumber ? 'border-red-500' : ''}
                />
                {formErrors.trnNumber && (
                  <p className="text-red-500 text-[11px] mt-0.5">{formErrors.trnNumber}</p>
                )}
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Trade License Number</label>
                <Input
                  type="text"
                  value={formData.tradeLicenseNumber}
                  onChange={(e) => setFormData({ ...formData, tradeLicenseNumber: e.target.value })}
                  placeholder="e.g. CN-1234567"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Primary Facility Location */}
          <div className="bg-slate-50 border border-slate-200/90 rounded-xl p-4 space-y-3">
            <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs uppercase tracking-wider pb-1 border-b border-slate-200">
              <MapPin className="w-3.5 h-3.5 text-[#E09C47]" />
              <span>Primary Facility Address</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-3">
                <label className="block text-slate-700 font-bold mb-1">Physical Address / Building / Street</label>
                <Input
                  type="text"
                  value={formData.primaryAddress}
                  onChange={(e) => setFormData({ ...formData, primaryAddress: e.target.value })}
                  placeholder="e.g. Warehouse 14, Street 18, Industrial Area"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Area / Suburb</label>
                <Input
                  type="text"
                  value={formData.primaryArea}
                  onChange={(e) => setFormData({ ...formData, primaryArea: e.target.value })}
                  placeholder="e.g. Al Quoz Industrial 3"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">City / Emirate</label>
                <Input
                  type="text"
                  value={formData.primaryCity}
                  onChange={(e) => setFormData({ ...formData, primaryCity: e.target.value })}
                  placeholder="Dubai"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Landmark Notes</label>
                <Input
                  type="text"
                  value={formData.primaryLandmarkNotes}
                  onChange={(e) => setFormData({ ...formData, primaryLandmarkNotes: e.target.value })}
                  placeholder="Behind Grand Mall"
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="text-xs font-semibold px-4 py-2 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateCustomerMutation.isPending}
              className="bg-[#E09C47] hover:bg-[#CD832A] text-white font-bold text-xs uppercase tracking-wider px-5 py-2 rounded-lg shadow-sm flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5 mr-1" />
              <span>{updateCustomerMutation.isPending ? 'Saving Changes...' : 'Save Customer Changes'}</span>
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
