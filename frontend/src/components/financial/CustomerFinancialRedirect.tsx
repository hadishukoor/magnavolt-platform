import { useParams, Navigate } from 'react-router-dom';

export function CustomerFinancialRedirect() {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={`/admin/financial/accounts/${id}?type=Customer`} replace />;
}
