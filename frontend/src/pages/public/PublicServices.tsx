import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, ShieldCheck, Cog, Flame } from 'lucide-react';

export const PublicServices: React.FC = () => {
  const verifiedServices = [
    {
      id: 'washer-repair',
      icon: Wrench,
      title: 'Commercial Washer-Extractor Servicing & Repair',
      description: 'On-site technical diagnostics, bearing replacements, drum seal installation, motorized drain valve repairs, and VFD inverter drive troubleshooting for 28kg+ high-spin commercial washers.',
      application: 'Hotel Laundries, Central Linen Plants, Laundromats',
    },
    {
      id: 'ironer-maintenance',
      icon: Flame,
      title: 'Flatwork Ironer Overhauls & Roll Padding',
      description: 'Nomex padding felt replacement, steam trap repair kits, heating element replacements (12kW+), and drive belt adjustment for industrial flatwork ironers.',
      application: 'Commercial Laundry Finishing Lines, Linen Processors',
    },
    {
      id: 'preventive-sla',
      icon: ShieldCheck,
      title: 'Scheduled Preventive Maintenance SLAs',
      description: 'Structured monthly and quarterly preventive maintenance contracts to inspect mechanical seals, thermostatic sensors, and pneumatic solenoids.',
      application: 'Corporate Facilities & Hotel Engineering Operations',
    },
    {
      id: 'emergency-dispatch',
      icon: Cog,
      title: 'Emergency Breakdown Dispatch',
      description: 'Rapid technician dispatch for critical machinery breakdowns tripping main power supplies or causing severe water/steam leaks.',
      application: 'High-Priority Industrial Facilities across UAE',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-bold text-magnavolt-accent uppercase tracking-wider">Engineering Capabilities</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Specialist Engineering Services</h1>
        <p className="text-sm sm:text-base text-slate-600">Technical support and maintenance services for commercial laundry and industrial equipment</p>
      </div>

      {/* Services List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {verifiedServices.map((service) => {
          const Icon = service.icon;
          return (
            <div key={service.id} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="p-3 w-fit rounded-xl bg-slate-900 text-magnavolt-accent">
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">{service.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{service.description}</p>
                <div className="pt-2 text-xs text-slate-500">
                  <strong className="text-slate-800">Typical Application:</strong> {service.application}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <Link
                  to="/request-service"
                  className="inline-flex items-center text-xs font-bold text-magnavolt-accent hover:text-amber-700 uppercase tracking-wider"
                >
                  <Wrench className="w-4 h-4 mr-1.5" />
                  Request Service Inspection &rarr;
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 text-center space-y-4 border border-slate-800">
        <h3 className="text-2xl font-bold">Require Customized Maintenance Support?</h3>
        <p className="text-sm text-slate-300 max-w-xl mx-auto">
          Contact our technical service department to discuss site inspection booking or facility maintenance requirements.
        </p>
        <div className="pt-2">
          <Link
            to="/request-service"
            className="inline-flex items-center px-6 py-3 rounded-xl bg-magnavolt-accent hover:bg-amber-600 text-white font-bold text-sm shadow transition-all"
          >
            REQUEST SERVICE
          </Link>
        </div>
      </div>
    </div>
  );
};
