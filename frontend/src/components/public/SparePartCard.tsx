import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PartPublicDto } from '../../services/sparePartsService';

interface SparePartCardProps {
  part: PartPublicDto;
  onOrderClick: (part: PartPublicDto) => void;
  isFeaturedCard?: boolean;
}

export const SparePartCard: React.FC<SparePartCardProps> = ({
  part,
  onOrderClick,
  isFeaturedCard = false,
}) => {
  const isFeatured = isFeaturedCard || part.isFeatured;
  const isAvailable = part.stockQuantity > 0;

  return (
    <div className="bg-white rounded-xs border border-slate-200 hover:border-slate-400 shadow-xs flex flex-col h-full overflow-hidden group transition-colors">
      {/* 1. Dedicated Image Area (Aspect 4:3) with Overlays */}
      <div className="w-full aspect-[4/3] bg-[#0B1528] overflow-hidden relative flex items-center justify-center p-3 border-b border-slate-200">
        <img
          src={part.imageUrl || '/images/website/parts/generic-technical-part.svg'}
          alt={part.partName}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 opacity-90"
        />

        {/* Top-Left Conditional Featured Badge */}
        {isFeatured && (
          <span className="absolute top-3 left-3 bg-[#E09C47] text-slate-950 text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded-xs shadow-xs">
            FEATURED
          </span>
        )}

        {/* Top-Right Professional Muted Slate Availability Status Badge */}
        <span className="absolute top-3 right-3 bg-slate-900/90 text-slate-200 border border-slate-700 text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-xs shadow-xs">
          {isAvailable ? 'AVAILABLE' : 'AVAILABLE ON REQUEST'}
        </span>
      </div>

      {/* 2. Card Content & Technical Metadata */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          {/* Metadata Row: Part Number (Left) & Category (Right) */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-700 font-mono bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-xs">
              {part.partNumber}
            </span>
            <span className="text-[10px] font-bold text-slate-500 uppercase font-mono truncate">
              {part.category}
            </span>
          </div>

          {/* Product Title */}
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 uppercase tracking-tight font-display group-hover:text-[#E09C47] transition-colors leading-snug">
            {part.partName}
          </h3>

          {/* Product Description */}
          <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
            {part.description || 'Commercial technical spare part for laundry & industrial equipment.'}
          </p>
        </div>

        {/* 3. Footer Area (Aligned to bottom via mt-auto) */}
        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] text-slate-400 font-bold font-mono uppercase block">Catalog Price</span>
            <span className="text-sm sm:text-base font-extrabold text-slate-900 font-mono">
              {part.defaultSellingPrice > 0
                ? `AED ${part.defaultSellingPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                : 'Price on Request'}
            </span>
          </div>

          <button
            onClick={() => onOrderClick(part)}
            className="bg-[#0B1528] hover:bg-slate-800 active:scale-[0.98] text-white px-4 py-2.5 rounded-md font-extrabold text-xs uppercase tracking-wider transition-all flex items-center shadow-xs shrink-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-700"
          >
            <span>ORDER PART</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1.5 text-[#E09C47]" />
          </button>
        </div>
      </div>
    </div>
  );
};
