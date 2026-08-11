import { createContext } from 'react';
import { CompanyPublicInfo } from '../services/company.service';

export interface CompanyContextType {
  companyInfo: CompanyPublicInfo | null;
  loading: boolean;
  displayPhone: string;
  telPhone: string;
  waPhone: string;
  whatsAppUrl: string;
}

export const CompanyContext = createContext<CompanyContextType>({
  companyInfo: null,
  loading: true,
  displayPhone: '',
  telPhone: '',
  waPhone: '',
  whatsAppUrl: '',
});
