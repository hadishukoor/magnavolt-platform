import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Globe, Wrench, Building2 } from 'lucide-react';
import { companyService, CompanyPublicInfo } from '../../services/company.service';

export const PublicContact: React.FC = () => {
  const [companyInfo, setCompanyInfo] = useState<CompanyPublicInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompanyInfo();
  }, []);

  const fetchCompanyInfo = async () => {
    setLoading(true);
    try {
      const data = await companyService.getPublicInfo();
      setCompanyInfo(data);
    } catch {
      // Fallback defaults
      setCompanyInfo({
        companyName: 'MAGNAVOLT TECHNICAL SERVICES L.L.C - S.P.C',
        address: 'Riyadh Street, Oud Metha, Dubai, UAE',
        city: 'Dubai',
        contactPhone: '+971 4 888 9900',
        contactEmail: 'info@magnavolt.ae',
        website: 'www.magnavolt.ae',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-bold text-magnavolt-accent uppercase tracking-wider">Corporate Communication</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Contact MAGNAVOLT</h1>
        <p className="text-sm sm:text-base text-slate-600">Get in touch with our technical dispatch & service administration department</p>
      </div>

      {/* Main Contact Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Branch Info Card */}
        <div className="lg:col-span-6 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center space-x-3 pb-4 border-b border-slate-100">
            <div className="p-3 rounded-xl bg-slate-900 text-magnavolt-accent">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Dubai Operations & Service Center</h2>
              <p className="text-xs text-slate-500">Master Service Dispatch & Operations Office</p>
            </div>
          </div>

          {loading ? (
            <div className="text-sm text-slate-500">Loading office details...</div>
          ) : companyInfo ? (
            <div className="space-y-4 text-sm text-slate-700">
              <div className="flex items-start space-x-3">
                <Building2 className="w-5 h-5 text-magnavolt-accent shrink-0 mt-0.5" />
                <span><strong>Legal Entity:</strong> {companyInfo.companyName}</span>
              </div>

              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-magnavolt-accent shrink-0 mt-0.5" />
                <span><strong>Address:</strong> {companyInfo.address}, {companyInfo.city}, UAE</span>
              </div>

              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-magnavolt-accent shrink-0" />
                <span><strong>Phone:</strong> {companyInfo.contactPhone}</span>
              </div>

              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-magnavolt-accent shrink-0" />
                <span><strong>Email:</strong> {companyInfo.contactEmail}</span>
              </div>

              <div className="flex items-center space-x-3">
                <Globe className="w-5 h-5 text-magnavolt-accent shrink-0" />
                <span><strong>Website:</strong> {companyInfo.website}</span>
              </div>
            </div>
          ) : null}

          <div className="pt-4">
            <Link
              to="/request-service"
              className="inline-flex items-center justify-center w-full px-6 py-3.5 rounded-xl bg-magnavolt-accent hover:bg-amber-600 text-white font-bold text-sm shadow transition-all"
            >
              <Wrench className="w-5 h-5 mr-2" />
              BOOK SERVICE INSPECTION
            </Link>
          </div>
        </div>

        {/* Technical Dispatch Info Card */}
        <div className="lg:col-span-6 bg-slate-900 text-white p-8 rounded-3xl border border-slate-800 shadow-lg space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="text-xl font-bold border-b border-slate-800 pb-3">Technical Dispatch & Field Support</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              For commercial laundry machinery breakdowns, technical diagnostics, or maintenance SLA inquiries, our technical dispatch team is available during standard business operating hours.
            </p>

            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 text-xs space-y-2 text-slate-300">
              <p><strong>Operating Hours:</strong> Monday &ndash; Saturday: 8:00 AM &ndash; 6:00 PM</p>
              <p><strong>Emergency Dispatch:</strong> Available for SLA Contract Customers</p>
              <p><strong>Service Coverage:</strong> Dubai, Abu Dhabi, & Northern Emirates</p>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-800">
            <a
              href="tel:+97148889900"
              className="flex items-center justify-center w-full px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs uppercase tracking-wider transition-all"
            >
              <Phone className="w-4 h-4 mr-2 text-magnavolt-accent" />
              Call Technical Support (+971 4 888 9900)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
