import React, { useState, useEffect, useRef } from 'react';
import { useCustomerSearch, useCustomers } from '../../features/customers/hooks/useCustomers';
import { CustomerSearchDto, CustomerDetailDto } from '../../services/customerService';
import { ClientQuickCreateModal } from './ClientQuickCreateModal';
import {
  Search,
  User,
  Building,
  Phone,
  MapPin,
  Plus,
  Loader2,
  X,
} from 'lucide-react';
import { Button } from '../ui/Button';

interface ClientSelectorProps {
  selectedCustomer: CustomerSearchDto | CustomerDetailDto | null;
  onSelectClient: (customer: CustomerSearchDto | CustomerDetailDto | null) => void;
  className?: string;
  placeholder?: string;
  autoFocus?: boolean;
}

export function ClientSelector({
  selectedCustomer,
  onSelectClient,
  className = '',
  placeholder = 'Search company name, contact person, phone number, or TRN...',
  autoFocus = false,
}: ClientSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounce search term by 250ms
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchTerm.trim());
    }, 250);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Fetch results based on debounced query, or fallback to all customers when query is empty
  const { data: searchResults, isLoading: isSearching } = useCustomerSearch(
    debouncedQuery,
    debouncedQuery.length > 0
  );
  const { data: allCustomers, isLoading: isLoadingAll } = useCustomers();

  const customersList = debouncedQuery.length > 0 ? searchResults || [] : (allCustomers || []).slice(0, 10);
  const isLoading = debouncedQuery.length > 0 ? isSearching : isLoadingAll;

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (customer: CustomerSearchDto) => {
    onSelectClient(customer);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleOpenQuickCreate = () => {
    setIsQuickCreateOpen(true);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Search Input Container */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className="w-full h-9 pl-9 pr-8 text-xs font-medium bg-white border border-slate-300 rounded-lg shadow-xs focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-all placeholder:text-slate-400"
        />
        {searchTerm ? (
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setDebouncedQuery('');
            }}
            className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 p-0.5 rounded-full"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : isLoading ? (
          <Loader2 className="absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 animate-spin" />
        ) : null}
      </div>

      {/* Floating Dropdown Results Menu */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden max-h-80 flex flex-col animate-in fade-in zoom-in-95 duration-100">
          {/* Header Action Bar */}
          <div className="bg-slate-50/80 px-3 py-2 border-b border-slate-100 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {debouncedQuery ? `Search Results (${customersList.length})` : 'Recent Client Directory'}
            </span>
            <button
              type="button"
              onClick={handleOpenQuickCreate}
              className="text-[11px] font-extrabold text-brand-orange hover:text-brand-orange/80 flex items-center space-x-1"
            >
              <Plus className="h-3 w-3" />
              <span>Register New Client</span>
            </button>
          </div>

          {/* Results List */}
          <div className="overflow-y-auto divide-y divide-slate-100 flex-1">
            {isLoading ? (
              <div className="p-6 text-center text-xs text-slate-500 flex items-center justify-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin text-brand-orange" />
                <span>Searching client database...</span>
              </div>
            ) : customersList.length > 0 ? (
              customersList.map((customer) => {
                const isSelected = selectedCustomer?.id === customer.id;
                return (
                  <button
                    key={customer.id}
                    type="button"
                    onClick={() => handleSelect(customer)}
                    className={`w-full text-left p-3 transition-colors flex items-start justify-between space-x-2 text-xs ${
                      isSelected
                        ? 'bg-orange-50/80 hover:bg-orange-100/60'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      {/* Company Name */}
                      <div className="flex items-center space-x-1.5">
                        {customer.companyName ? (
                          <>
                            <Building className="h-3.5 w-3.5 text-brand-orange shrink-0" />
                            <span className="font-bold text-slate-900 truncate">
                              {customer.companyName}
                            </span>
                          </>
                        ) : (
                          <>
                            <User className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                            <span className="font-bold text-slate-900 truncate">
                              {customer.fullName}
                            </span>
                          </>
                        )}
                        {customer.trnNumber && (
                          <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1 py-0.5 rounded border border-slate-200 shrink-0">
                            TRN: {customer.trnNumber}
                          </span>
                        )}
                      </div>

                      {/* Contact Person & Phone */}
                      <div className="flex flex-wrap items-center gap-x-3 text-[11px] text-slate-600">
                        {customer.companyName && (
                          <span className="flex items-center space-x-1">
                            <User className="h-3 w-3 text-slate-400" />
                            <span>{customer.fullName}</span>
                          </span>
                        )}
                        <span className="flex items-center space-x-1 font-mono text-slate-700 font-medium">
                          <Phone className="h-3 w-3 text-slate-400" />
                          <span>{customer.phone}</span>
                        </span>
                        {customer.primaryAddress && (
                          <span className="flex items-center space-x-1 text-slate-500 truncate max-w-xs">
                            <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                            <span className="truncate">{customer.primaryAddress}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Locations Count Badge */}
                    <div className="shrink-0 text-right">
                      <span className="inline-flex items-center text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                        {customer.locationsCount || customer.locations?.length || 1}{' '}
                        {(customer.locationsCount || customer.locations?.length || 1) === 1 ? 'Site' : 'Sites'}
                      </span>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-6 text-center space-y-2">
                <p className="text-xs text-slate-600 font-medium">
                  No registered clients found matching &ldquo;{debouncedQuery}&rdquo;.
                </p>
                <Button
                  type="button"
                  size="xs"
                  onClick={handleOpenQuickCreate}
                  className="bg-brand-orange hover:bg-brand-orange/90 text-white font-bold text-xs"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  <span>Register &ldquo;{debouncedQuery}&rdquo; as New Client</span>
                </Button>
              </div>
            )}
          </div>

          {/* Footer Action */}
          <div className="bg-slate-50 px-3 py-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Press <kbd className="font-mono bg-white border border-slate-200 px-1 rounded">ESC</kbd> to close</span>
            <button
              type="button"
              onClick={handleOpenQuickCreate}
              className="text-brand-orange hover:underline font-bold inline-flex items-center space-x-1"
            >
              <Plus className="h-3 w-3" />
              <span>Create Client</span>
            </button>
          </div>
        </div>
      )}

      {/* Quick Create Client Modal */}
      {isQuickCreateOpen && (
        <ClientQuickCreateModal
          isOpen={isQuickCreateOpen}
          onClose={() => setIsQuickCreateOpen(false)}
          initialQuery={searchTerm}
          onCustomerCreated={(newCust) => {
            onSelectClient(newCust);
            setIsQuickCreateOpen(false);
          }}
        />
      )}
    </div>
  );
}
