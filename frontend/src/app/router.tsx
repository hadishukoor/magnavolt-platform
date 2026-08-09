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

// Internal Management Pages
import { PartsList } from '../pages/admin/PartsList';
import { AdminPartsOrdersList } from '../pages/admin/AdminPartsOrdersList';
import { AdminPartsOrderDetail } from '../pages/admin/AdminPartsOrderDetail';
import { StaffList } from '../pages/admin/StaffList';
import { CustomersList } from '../pages/admin/CustomersList';
import { CompaniesList } from '../pages/admin/CompaniesList';
import { EquipmentList } from '../pages/admin/EquipmentList';
import { CompanySettingsPage } from '../pages/admin/CompanySettings';
import { AuditLogsList } from '../pages/admin/AuditLogsList';

// Public Corporate Website Pages
import { PublicHome } from '../pages/public/PublicHome';
import { PublicAbout } from '../pages/public/PublicAbout';
import { PublicServices } from '../pages/public/PublicServices';
import { PublicPartsCatalog } from '../pages/public/PublicPartsCatalog';
import { PublicRefurbishedMachines } from '../pages/public/PublicRefurbishedMachines';
import { PublicRequestService } from '../pages/public/PublicRequestService';
import { PublicContact } from '../pages/public/PublicContact';

// Errors
import { NotFound404, Forbidden403, ServerError500 } from '../pages/errors/ErrorPages';

export const router = createBrowserRouter([
  // Public Corporate Website Routes
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <PublicHome /> },
      { path: 'about', element: <PublicAbout /> },
      { path: 'services', element: <PublicServices /> },
      { path: 'parts', element: <PublicPartsCatalog /> },
      { path: 'refurbished-machines', element: <PublicRefurbishedMachines /> },
      { path: 'request-service', element: <PublicRequestService /> },
      { path: 'contact', element: <PublicContact /> },
      // Redirect legacy routes to request-service
      { path: 'book', element: <Navigate to="/request-service" replace /> },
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

      // Service Requests
      { path: 'servicerequests', element: <ServiceRequestsList /> },
      { path: 'servicerequests/:id', element: <ServiceRequestDetail /> },

      // Commercial Quotations
      { path: 'quotations', element: <QuotationsList /> },
      { path: 'quotations/:id', element: <QuotationDetail /> },

      // Financial Invoices
      { path: 'invoices', element: <InvoicesList /> },
      { path: 'invoices/:id', element: <InvoiceDetail /> },

      // Spare Parts Inventory & Order Management
      { path: 'parts', element: <PartsList /> },
      { path: 'parts-orders', element: <AdminPartsOrdersList /> },
      { path: 'parts-orders/:id', element: <AdminPartsOrderDetail /> },

      // Management Modules
      { path: 'staff', element: <StaffList /> },
      { path: 'customers', element: <CustomersList /> },
      { path: 'companies', element: <CompaniesList /> },
      { path: 'equipment', element: <EquipmentList /> },
      { path: 'settings', element: <CompanySettingsPage /> },
      { path: 'auditlogs', element: <AuditLogsList /> },
    ],
  },

  // Error Boundary Routes
  { path: '/403', element: <Forbidden403 /> },
  { path: '/500', element: <ServerError500 /> },
  { path: '/404', element: <NotFound404 /> },
  { path: '*', element: <NotFound404 /> },
]);
