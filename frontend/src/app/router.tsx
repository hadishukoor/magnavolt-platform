import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { AdminLayout } from '../layouts/AdminLayout';
import { PublicLayout } from '../layouts/PublicLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { TechnicianLayout } from '../layouts/TechnicianLayout';
import { CustomerFinancialRedirect } from '../components/financial/CustomerFinancialRedirect';
import { ROUTES } from './routes';

// Admin ERP Pages
import { Login } from '../pages/admin/Login';
import { AdminLogin } from '../pages/admin/AdminLogin';
import { TechnicianLogin } from '../pages/technician/TechnicianLogin';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { ServiceRequestsList } from '../pages/admin/ServiceRequestsList';
import { ServiceRequestDetail } from '../pages/admin/ServiceRequestDetail';
import { QuotationsList } from '../pages/admin/QuotationsList';
import { QuotationDetail } from '../pages/admin/QuotationDetail';
import { AdminQuotationEditor } from '../pages/admin/AdminQuotationEditor';
import { AdminCommercialQuotationBuilder } from '../pages/admin/AdminCommercialQuotationBuilder';
import { InvoicesList } from '../pages/admin/InvoicesList';
import { InvoiceDetail } from '../pages/admin/InvoiceDetail';
import { AdminCommercialInvoiceBuilder } from '../pages/admin/AdminCommercialInvoiceBuilder';
import { FinancialDashboard } from '../pages/admin/FinancialDashboard';
import { FinancialAccountsList } from '../pages/admin/FinancialAccountsList';
import { CustomerFinancialDetail } from '../pages/admin/CustomerFinancialDetail';
import { AdminSessionsList } from '../pages/admin/AdminSessionsList';

// Internal Management Pages
import { PartsList } from '../pages/admin/PartsList';
import { AdminPartsOrdersList } from '../pages/admin/AdminPartsOrdersList';
import { AdminPartsOrderDetail } from '../pages/admin/AdminPartsOrderDetail';
import { StaffList } from '../pages/admin/StaffList';
import { CustomersList } from '../pages/admin/CustomersList';
import { CompaniesList } from '../pages/admin/CompaniesList';
import { CompanySettingsPage } from '../pages/admin/CompanySettings';
import { AuditLogsList } from '../pages/admin/AuditLogsList';

// Technician Field Portal Pages
import { TechnicianJobsList } from '../pages/technician/TechnicianJobsList';
import { TechnicianJobDetail } from '../pages/technician/TechnicianJobDetail';
import { TechnicianCreateServiceRequest } from '../pages/technician/TechnicianCreateServiceRequest';
import { TechnicianQuickFix } from '../pages/technician/TechnicianQuickFix';
import { TechnicianQuotationsList } from '../pages/technician/TechnicianQuotationsList';
import { TechnicianQuotationEditor } from '../pages/technician/TechnicianQuotationEditor';
import { TechnicianInvoicesList } from '../pages/technician/TechnicianInvoicesList';
import { TechnicianInvoiceDetail } from '../pages/technician/TechnicianInvoiceDetail';
import { TechnicianPartsCatalog } from '../pages/technician/TechnicianPartsCatalog';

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
      { path: 'book', element: <Navigate to={ROUTES.PUBLIC.REQUEST_SERVICE} replace /> },
    ],
  },

  // Auth Routes
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      { path: 'login', element: <Login /> },
      { path: 'admin/login', element: <AdminLogin /> },
      { path: 'tech/login', element: <TechnicianLogin /> },
    ],
  },

  // Protected Field Technician Portal Routes (/tech/*)
  {
    path: ROUTES.TECH.ROOT,
    element: (
      <ProtectedRoute allowedRoles={['Technician']}>
        <TechnicianLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to={ROUTES.TECH.JOBS} replace /> },
      { path: 'jobs', element: <TechnicianJobsList /> },
      { path: 'jobs/new', element: <TechnicianCreateServiceRequest /> },
      { path: 'jobs/:id', element: <TechnicianJobDetail /> },
      { path: 'quick-fix', element: <TechnicianQuickFix /> },
      { path: 'quotations', element: <TechnicianQuotationsList /> },
      { path: 'quotations/new', element: <TechnicianQuotationEditor /> },
      { path: 'quotations/:id', element: <TechnicianQuotationEditor /> },
      { path: 'invoices', element: <TechnicianInvoicesList /> },
      { path: 'invoices/:id', element: <TechnicianInvoiceDetail /> },
      { path: 'parts', element: <TechnicianPartsCatalog /> },
    ],
  },

  // Protected Administrative ERP Routes (/admin/*)
  {
    path: ROUTES.ADMIN.ROOT,
    element: (
      <ProtectedRoute allowedRoles={['Admin']}>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to={ROUTES.ADMIN.DASHBOARD} replace /> },
      { path: 'dashboard', element: <AdminDashboard /> },

      // Service Requests
      { path: 'servicerequests', element: <ServiceRequestsList /> },
      { path: 'servicerequests/:id', element: <ServiceRequestDetail /> },
      { path: 'service-requests', element: <ServiceRequestsList /> },
      { path: 'service-requests/:id', element: <ServiceRequestDetail /> },

      // Commercial Quotations
      { path: 'quotations', element: <QuotationsList /> },
      { path: 'quotations/new', element: <AdminQuotationEditor /> },
      { path: 'quotations/new-custom', element: <AdminCommercialQuotationBuilder /> },
      { path: 'quotations/:id', element: <QuotationDetail /> },
      { path: 'quotations/:id/edit', element: <AdminQuotationEditor /> },

      // Financial Invoices
      { path: 'invoices', element: <InvoicesList /> },
      { path: 'invoices/new-commercial', element: <AdminCommercialInvoiceBuilder /> },
      { path: 'invoices/:id', element: <InvoiceDetail /> },

      // Financial Management & Statements of Account (SOA)
      { path: 'financial', element: <FinancialDashboard /> },
      { path: 'financial/accounts', element: <FinancialAccountsList /> },
      { path: 'financial/accounts/:id', element: <CustomerFinancialDetail /> },
      { path: 'financial/customers/:id', element: <CustomerFinancialRedirect /> },

      // Spare Parts Inventory & Order Management
      { path: 'parts', element: <PartsList /> },
      { path: 'parts-orders', element: <AdminPartsOrdersList /> },
      { path: 'parts-orders/:id', element: <AdminPartsOrderDetail /> },

      // Management Modules
      { path: 'staff', element: <StaffList /> },
      { path: 'customers', element: <CustomersList /> },
      { path: 'companies', element: <CompaniesList /> },
      { path: 'commercial-accounts', element: <Navigate to="/admin/companies" replace /> },
      { path: 'equipment', element: <Navigate to="/admin/companies" replace /> },
      { path: 'settings', element: <CompanySettingsPage /> },
      { path: 'sessions', element: <AdminSessionsList /> },
      { path: 'auditlogs', element: <AuditLogsList /> },
      { path: 'audit', element: <Navigate to="/admin/auditlogs" replace /> },
    ],
  },

  // Error Boundary Routes
  { path: ROUTES.ERRORS.FORBIDDEN, element: <Forbidden403 /> },
  { path: ROUTES.ERRORS.SERVER_ERROR, element: <ServerError500 /> },
  { path: ROUTES.ERRORS.NOT_FOUND, element: <NotFound404 /> },
  { path: '*', element: <NotFound404 /> },
]);
