import React from 'react';

export interface DocumentSparePartItem {
  id?: number | string;
  itemDescription: string;
  partNumber?: string | null;
  quantity?: number | null;
  unitPrice?: number | null;
  unitPriceAed?: number | null;
  totalPrice?: number | null;
  totalPriceAed?: number | null;
  lineTotalAed?: number | null;
}

export interface SparePartsTableProps {
  parts: DocumentSparePartItem[];
}

export const SparePartsTable: React.FC<SparePartsTableProps> = ({ parts }) => {
  if (!parts || parts.length === 0) return null;

  const partsSubtotal = parts.reduce((sum, item) => {
    const total = item.totalPriceAed ?? item.totalPrice ?? item.lineTotalAed ?? ((item.quantity ?? 1) * (item.unitPriceAed ?? item.unitPrice ?? 0));
    return sum + total;
  }, 0);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-slate-900 uppercase tracking-wider">
          REPLACEMENT SPARE PARTS & HARDWARE (OEM & CUSTOM)
        </span>
        <span className="text-xs font-semibold text-slate-700">
          Parts Subtotal: <strong className="text-slate-900 font-mono">{partsSubtotal.toFixed(2)} AED</strong>
        </span>
      </div>

      <div className="border border-slate-200 rounded-lg overflow-x-auto">
        <table className="w-full min-w-[500px] text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-2.5 px-3 w-12 text-center">#</th>
              <th className="py-2.5 px-3">PART DESCRIPTION / SKU</th>
              <th className="py-2.5 px-3 text-center w-20">QTY</th>
              <th className="py-2.5 px-3 text-right w-32">UNIT PRICE (AED)</th>
              <th className="py-2.5 px-3 text-right w-32">TOTAL (AED)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono">
            {parts.map((part, index) => {
              const qty = part.quantity ?? 1;
              const unitPrice = part.unitPriceAed ?? part.unitPrice ?? 0;
              const total = part.totalPriceAed ?? part.totalPrice ?? part.lineTotalAed ?? (qty * unitPrice);

              return (
                <tr key={part.id || index} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-2.5 px-3 text-center text-slate-400 font-sans">{index + 1}</td>
                  <td className="py-2.5 px-3 font-sans font-medium text-slate-800">
                    {part.itemDescription}
                    {part.partNumber && (
                      <span className="ml-1.5 text-[10px] font-mono text-slate-400">
                        [{part.partNumber}]
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-center text-slate-700">{qty}</td>
                  <td className="py-2.5 px-3 text-right text-slate-700">{unitPrice.toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-slate-900">{total.toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SparePartsTable;
