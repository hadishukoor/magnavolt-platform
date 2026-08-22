import React from 'react';

export const IndustrialMarquee: React.FC = () => {
  const tickerItems = [
    'COMMERCIAL LAUNDRY REPAIR',
    'PREVENTIVE MAINTENANCE CONTRACTS',
    'OEM SPARE PARTS',
    'FLATWORK IRONER CALIBRATION',
    'DRIVE MOTOR REBUILDING',
    'PNEUMATIC CONTROL SERVICING',
  ];

  return (
    <div className="w-full bg-[#0B1528] border-y border-slate-800 overflow-hidden py-3.5 select-none group">
      <div className="flex w-max animate-marquee">
        {/* Track 1 */}
        <div className="flex items-center space-x-6 shrink-0 pr-6">
          {tickerItems.map((item, index) => (
            <React.Fragment key={`t1-${index}`}>
              <span className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                {item}
              </span>
              <span className="text-xs font-mono font-bold text-slate-600">//</span>
            </React.Fragment>
          ))}
        </div>

        {/* Track 2 (Duplicate for Seamless Infinite Loop) */}
        <div className="flex items-center space-x-6 shrink-0 pr-6">
          {tickerItems.map((item, index) => (
            <React.Fragment key={`t2-${index}`}>
              <span className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase">
                {item}
              </span>
              <span className="text-xs font-mono font-bold text-slate-600">//</span>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};
