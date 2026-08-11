import React, { useEffect, useState } from 'react';
import { companyService, CompanyPublicInfo } from '../services/company.service';
import { normalizePhoneForTel, normalizePhoneForWhatsApp } from '../utils/phoneUtils';
import { CompanyContext } from './CompanyContextInstance';

export const CompanyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [companyInfo, setCompanyInfo] = useState<CompanyPublicInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    companyService
      .getPublicInfo()
      .then((data) => {
        if (isMounted) {
          setCompanyInfo(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setCompanyInfo({
            companyName: 'MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C',
            address: 'Riyadh Street, Oud Metha, Dubai, UAE',
            city: 'Dubai',
            contactPhone: '+971 4 888 9900',
            contactEmail: 'info@magnavolt.ae',
            website: 'www.magnavolt.ae',
          });
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const displayPhone = companyInfo?.contactPhone || '';
  const telPhone = normalizePhoneForTel(displayPhone);
  const waPhone = normalizePhoneForWhatsApp(displayPhone);
  const defaultMsg = encodeURIComponent('Hello MAGNAVOLT Technical Services, I would like to enquire about your services.');
  const whatsAppUrl = waPhone ? `https://wa.me/${waPhone}?text=${defaultMsg}` : '';

  return (
    <CompanyContext.Provider value={{ companyInfo, loading, displayPhone, telPhone, waPhone, whatsAppUrl }}>
      {children}
    </CompanyContext.Provider>
  );
};
