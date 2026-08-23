import React from 'react';

export interface DocumentLaborItem {
  id?: number | string;
  itemDescription: string;
  chargeAmount?: number | null;
  chargeAmountAed?: number | null;
  totalPrice?: number | null;
  totalPriceAed?: number | null;
  lineTotalAed?: number | null;
}

export interface LaborServicesTableProps {
  services: DocumentLaborItem[];
}

export const LaborServicesTable: React.FC<LaborServicesTableProps> = ({ services }) => {
  if (!services || services.length === 0) return null;

  const laborSubtotal = services.reduce((sum, item) => {
    const amount = item.totalPriceAed ?? item.totalPrice ?? item.chargeAmountAed ?? item.chargeAmount ?? item.lineTotalAed ?? 0;
    return sum + amount;
  }, 0);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-slate-900 uppercase tracking-wider">
          LABOR & TECHNICAL SERVICE CHARGES
        </span>
        <span className="text-xs font-semibold text-slate-700">
          Labor Subtotal: <strong className="text-slate-900 font-mono">{laborSubtotal.toFixed(2)} AED</strong>
        </span>
      </div>

      <div className="border border-slate-200 rounded-lg overflow-x-auto">
        <table className="w-full min-w-[450px] text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-2.5 px-3 w-12 text-center">#</th>
              <th className="py-2.5 px-3">SCOPE OF WORK / SERVICE DESCRIPTION</th>
              <th className="py-2.5 px-3 text-right w-44">SERVICE CHARGE (AED)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono">
            {services.map((service, index) => {
              const charge = service.totalPriceAed ?? service.totalPrice ?? service.chargeAmountAed ?? service.chargeAmount ?? service.lineTotalAed ?? 0;

              return (
                <tr key={service.id || index} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-2.5 px-3 text-center text-slate-400 font-sans">{index + 1}</td>
                  <td className="py-2.5 px-3 font-sans font-medium text-slate-800">
                    {service.itemDescription}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-slate-900">{charge.toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LaborServicesTable;
