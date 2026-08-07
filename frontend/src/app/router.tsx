import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { AdminLayout } from '../layouts/AdminLayout';
import { PublicLayout } from '../layouts/PublicLayout';
import { AuthLayout } from '../layouts/AuthLayout';

// Admin ERP Pages
import { Login } from '../pages/admin/Login';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { ServiceRequestsList } from '../pages/admin/ServiceRequestsList';
import { ServiceRequestDetail } from '../pages/admin/ServiceRequestDetail';
import { QuotationsList } from '../pages/admin/QuotationsList';
import { QuotationDetail } from '../pages/admin/QuotationDetail';
import { InvoicesList } from '../pages/admin/InvoicesList';
import { InvoiceDetail } from '../pages/admin/InvoiceDetail';

// Internal Management Pages (Phase 3I & 3J)
import { PartsList } from '../pages/admin/PartsList';
import { StaffList } from '../pages/admin/StaffList';
import { CustomersList } from '../pages/admin/CustomersList';
import { CompaniesList } from '../pages/admin/CompaniesList';
import { EquipmentList } from '../pages/admin/EquipmentList';
import { AuditLogs } from '../pages/admin/AdminPlaceholders';

// Public Pages
import {
  PublicHome,
  PublicParts,
  PublicTrack,
  PublicBook,
  PublicContact,
} from '../pages/public/PublicPlaceholders';

// Dev & Errors
import { DevPlayground } from '../pages/dev/DevPlayground';
import { NotFound404, Forbidden403, ServerError500 } from '../pages/errors/ErrorPages';

export const router = createBrowserRouter([
  // Public Corporate Website Routes
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <PublicHome /> },
      { path: 'parts', element: <PublicParts /> },
      { path: 'track', element: <PublicTrack /> },
      { path: 'book', element: <PublicBook /> },
      { path: 'contact', element: <PublicContact /> },
    ],
  },

  // Auth Routes
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      { path: 'login', element: <Login /> },
    ],
  },

  // Protected Administrative ERP Routes
  {
    path: '/admin',
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/admin/dashboard" replace /> },
      { path: 'dashboard', element: <AdminDashboard /> },

      // Phase 3F Service Requests
      { path: 'servicerequests', element: <ServiceRequestsList /> },
      { path: 'servicerequests/:id', element: <ServiceRequestDetail /> },

      // Phase 3G Commercial Quotations
      { path: 'quotations', element: <QuotationsList /> },
      { path: 'quotations/:id', element: <QuotationDetail /> },

      // Phase 3H Invoice Billing
      { path: 'invoices', element: <InvoicesList /> },
      { path: 'invoices/:id', element: <InvoiceDetail /> },

      // Phase 3I Spare Parts Inventory
      { path: 'parts', element: <PartsList /> },

      // Phase 3J Management Modules
      { path: 'staff', element: <StaffList /> },
      { path: 'customers', element: <CustomersList /> },
      { path: 'companies', element: <CompaniesList /> },
      { path: 'equipment', element: <EquipmentList /> },
      { path: 'auditlogs', element: <AuditLogs /> },
    ],
  },

  // Internal Dev Playground
  {
    path: '/dev/components',
    element: <DevPlayground />,
  },

  // Error Boundary Routes
  { path: '/403', element: <Forbidden403 /> },
  { path: '/500', element: <ServerError500 /> },
  { path: '/404', element: <NotFound404 /> },
  { path: '*', element: <NotFound404 /> },
]);
