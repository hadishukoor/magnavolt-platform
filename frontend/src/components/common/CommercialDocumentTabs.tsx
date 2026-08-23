import React from 'react';
import { FileText, Edit2 } from 'lucide-react';

export interface CommercialDocumentTabsProps {
  activeTab: 'preview' | 'edit';
  onChange: (tab: 'preview' | 'edit') => void;
  previewLabel?: string;
  editLabel?: string;
  className?: string;
}

export const CommercialDocumentTabs: React.FC<CommercialDocumentTabsProps> = ({
  activeTab,
  onChange,
  previewLabel = 'Official Letterhead Preview',
  editLabel = 'Edit Commercial Details',
  className = '',
}) => {
  return (
    <div
      className={`flex items-center space-x-1 p-1 bg-slate-200/80 rounded-xl border border-slate-300/80 w-fit shadow-2xs ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange('preview')}
        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
          activeTab === 'preview'
            ? 'bg-white text-slate-900 shadow-xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        <FileText className="h-3.5 w-3.5" />
        <span>{previewLabel}</span>
      </button>

      <button
        type="button"
        onClick={() => onChange('edit')}
        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
          activeTab === 'edit'
            ? 'bg-white text-slate-900 shadow-xs'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        <Edit2 className="h-3.5 w-3.5" />
        <span>{editLabel}</span>
      </button>
    </div>
  );
};

export default CommercialDocumentTabs;
