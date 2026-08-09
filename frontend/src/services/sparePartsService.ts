import { apiClient } from './apiClient';

export interface PartPublicDto {
  id: number;
  partNumber: string;
  partName: string;
  category: string;
  description?: string;
  stockQuantity: number;
  minimumStockQuantity: number;
  defaultSellingPrice: number;
  defaultSellingPriceAed?: number;
  stockStatus: string;
  isActive?: boolean;
  imageUrl?: string;
  isFeatured?: boolean;
}

export interface CreatePublicSparePartsOrderPayload {
  partId: number;
  quantity: number;
  firstName: string;
  lastName: string;
  companyName?: string;
  phone: string;
  email: string;
  deliveryAddress: string;
  city: string;
  deliveryArea?: string;
  deliveryNotes?: string;
  technicalSpecifications?: string;
}

export interface PublicPartsOrderResultDto {
  orderReference: string;
  createdAt: string;
  status: string;
  paymentStatus: string;
  partName: string;
  partNumber: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  customerName: string;
  deliveryAddress: string;
  city: string;
  message: string;
}

export interface SparePartsOrderDto {
  id: number;
  orderReference: string;
  createdAt: string;
  source: string;
  customerName: string;
  companyName?: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  city: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  amountReceived: number;
  balanceDue: number;
  itemCount: number;
}

export interface SparePartsOrderItemDto {
  id: number;
  partId: number;
  partName: string;
  partNumber: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  technicalSpecifications?: string;
}

export interface SparePartsOrderPaymentDto {
  id: number;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  paymentReference?: string;
  notes?: string;
  createdAt: string;
}

export interface SparePartsOrderDetailDto {
  id: number;
  orderReference: string;
  createdAt: string;
  updatedAt: string;
  source: string;
  customerId?: number;
  companyId?: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName?: string;
  deliveryAddress: string;
  city: string;
  deliveryArea?: string;
  deliveryNotes?: string;
  status: string;
  paymentStatus: string;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  amountReceived: number;
  balanceDue: number;
  adminNotes?: string;
  adminWhatsAppNotificationUrl: string;
  items: SparePartsOrderItemDto[];
  payments: SparePartsOrderPaymentDto[];
}

export const sparePartsService = {
  // Public Catalog & Order Submission
  async getPublicCatalog(category?: string, searchTerm?: string): Promise<PartPublicDto[]> {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (searchTerm) params.append('searchTerm', searchTerm);

    const response = await apiClient.get(`/api/public/parts?${params.toString()}`);
    return response.data;
  },

  async getPublicPartById(id: number): Promise<PartPublicDto> {
    const response = await apiClient.get(`/api/public/parts/${id}`);
    return response.data;
  },

  async submitPublicOrder(payload: CreatePublicSparePartsOrderPayload): Promise<PublicPartsOrderResultDto> {
    const response = await apiClient.post('/api/public/parts-orders', payload);
    return response.data;
  },

  // Admin Order Management
  async getAdminOrders(searchTerm?: string, status?: string, paymentStatus?: string): Promise<SparePartsOrderDto[]> {
    const params = new URLSearchParams();
    if (searchTerm) params.append('searchTerm', searchTerm);
    if (status) params.append('status', status);
    if (paymentStatus) params.append('paymentStatus', paymentStatus);

    const response = await apiClient.get(`/api/admin/parts-orders?${params.toString()}`);
    return response.data;
  },

  async getAdminOrderById(id: number): Promise<SparePartsOrderDetailDto> {
    const response = await apiClient.get(`/api/admin/parts-orders/${id}`);
    return response.data;
  },

  async updateOrderStatus(id: number, status: string, adminNotes?: string): Promise<SparePartsOrderDetailDto> {
    const response = await apiClient.patch(`/api/admin/parts-orders/${id}/status`, { status, adminNotes });
    return response.data;
  },

  async recordPayment(id: number, payload: { amount: number; paymentMethod: string; paymentDate?: string; paymentReference?: string; notes?: string }): Promise<SparePartsOrderDetailDto> {
    const response = await apiClient.post(`/api/admin/parts-orders/${id}/payments`, payload);
    return response.data;
  }
};
