import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { AdminLayout } from '../layouts/AdminLayout';
import { PublicLayout } from '../layouts/PublicLayout';
import { AuthLayout } from '../layouts/AuthLayout';

import { Login } from '../pages/admin/Login';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import {
  ServiceRequests,
  Quotations,
  Invoices,
  Parts,
  Staff,
  Customers,
  Companies,
  Equipment,
  AuditLogs,
} from '../pages/admin/AdminPlaceholders';

import {
  PublicHome,
  PublicParts,
  PublicTrack,
  PublicBook,
  PublicContact,
} from '../pages/public/PublicPlaceholders';

import { DevPlayground } from '../pages/dev/DevPlayground';
import { NotFound404, Forbidden403, ServerError500 } from '../pages/errors/ErrorPages';

export const router = createBrowserRouter([
  // Auth Layout Routes
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <Login /> },
    ],
  },

  // Admin Protected Layout Routes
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
      { path: 'servicerequests', element: <ServiceRequests /> },
      { path: 'quotations', element: <Quotations /> },
      { path: 'invoices', element: <Invoices /> },
      { path: 'parts', element: <Parts /> },
      { path: 'staff', element: <Staff /> },
      { path: 'customers', element: <Customers /> },
      { path: 'companies', element: <Companies /> },
      { path: 'equipment', element: <Equipment /> },
      { path: 'auditlogs', element: <AuditLogs /> },
    ],
  },

  // Development Component Playground Route
  {
    path: '/dev/components',
    element: <DevPlayground />,
  },

  // Public Corporate Website Layout Routes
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

  // Error Pages
  { path: '/403', element: <Forbidden403 /> },
  { path: '/500', element: <ServerError500 /> },
  { path: '/404', element: <NotFound404 /> },
  { path: '*', element: <NotFound404 /> },
]);
