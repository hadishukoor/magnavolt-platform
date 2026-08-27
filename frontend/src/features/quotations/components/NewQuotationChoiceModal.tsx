import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog } from '../../../components/ui/Dialog';
import { Wrench, FileText, ArrowRight, Sparkles } from 'lucide-react';

interface NewQuotationChoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectServiceQuotation: () => void;
}

export const NewQuotationChoiceModal: React.FC<NewQuotationChoiceModalProps> = ({
  isOpen,
  onClose,
  onSelectServiceQuotation,
}) => {
  const navigate = useNavigate();

  const handleSelectCommercial = () => {
    onClose();
    navigate('/admin/quotations/new-custom');
  };

  const handleSelectService = () => {
    onClose();
    if (onSelectServiceQuotation) {
      onSelectServiceQuotation();
    } else {
      navigate('/admin/quotations/new');
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Quotation"
      className="max-w-2xl"
    >
      <div className="space-y-4 py-2">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Select the type of quotation you would like to prepare for the client:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Option 1: Service Quotation */}
          <button
            type="button"
            onClick={handleSelectService}
            className="group relative flex flex-col p-5 text-left rounded-xl border-2 border-slate-200 dark:border-slate-700 hover:border-brand-primary dark:hover:border-brand-primary bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 transition-all shadow-sm hover:shadow-md cursor-pointer text-left"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xl group-hover:scale-110 transition-transform">
                <Wrench className="w-6 h-6" />
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300">
                QT-YYYY-XXXX
              </span>
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1 group-hover:text-brand-primary transition-colors">
              🔧 Service Quotation
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4 flex-1">
              Coupled to a Service Request, field diagnosis, technician labor hours, and required replacement spare parts.
            </p>
            <div className="flex items-center text-xs font-semibold text-brand-primary dark:text-brand-accent mt-auto group-hover:translate-x-1 transition-transform">
              <span>Select Service Ticket</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </div>
          </button>

          {/* Option 2: Custom Commercial Quotation */}
          <button
            type="button"
            onClick={handleSelectCommercial}
            className="group relative flex flex-col p-5 text-left rounded-xl border-2 border-slate-200 dark:border-slate-700 hover:border-purple-500 dark:hover:border-purple-400 bg-white dark:bg-slate-800 hover:bg-purple-50/30 dark:hover:bg-purple-950/20 transition-all shadow-sm hover:shadow-md cursor-pointer text-left"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-xl group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-300">
                CQ-YYYY-XXXX
              </span>
            </div>
            <div className="flex items-center space-x-1.5 mb-1">
              <h4 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                📄 Custom Commercial Quotation
              </h4>
              <Sparkles className="w-4 h-4 text-purple-500 animate-pulse" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4 flex-1">
              Standalone commercial proposal for machinery sales, dry cleaning units, steam presses, spotting equipment, products, or custom supply contracts.
            </p>
            <div className="flex items-center text-xs font-semibold text-purple-600 dark:text-purple-400 mt-auto group-hover:translate-x-1 transition-transform">
              <span>Open Commercial Builder</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </div>
          </button>
        </div>
      </div>
    </Dialog>
  );
};
