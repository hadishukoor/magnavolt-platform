import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuotationDetail } from '../../features/quotations/hooks/useQuotations';
import { StandaloneCommercialQuotationEditor } from '../../components/quotations/StandaloneCommercialQuotationEditor';

export const AdminCommercialQuotationBuilder: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEditMode = Boolean(id);
  const quoteId = Number(id);

  const { data: existingQuotation, isLoading: isLoadingExisting } = useQuotationDetail(
    isEditMode ? quoteId : 0
  );

  if (isEditMode && isLoadingExisting) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-8 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="inline-block w-8 h-8 border-4 border-slate-300 border-t-amber-500 rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Loading Commercial Quotation {isEditMode ? `CQ #${quoteId}` : ''}...
          </p>
        </div>
      </div>
    );
  }

  return (
    <StandaloneCommercialQuotationEditor
      quotation={existingQuotation}
      isNew={!isEditMode}
      showStandaloneHeader={true}
      onSuccess={(saved) => navigate(`/admin/quotations/${saved.id}`)}
      onCancel={() => navigate(isEditMode ? `/admin/quotations/${quoteId}` : '/admin/quotations')}
    />
  );
};

export default AdminCommercialQuotationBuilder;
