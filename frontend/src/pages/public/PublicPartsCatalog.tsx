import React, { useState, useEffect, useCallback } from 'react';
import { Search, Filter, Package, ArrowRight, Star } from 'lucide-react';
import { PartPublicDto, sparePartsService } from '../../services/sparePartsService';
import { PublicPartOrderModal } from '../../components/public/PublicPartOrderModal';
import { ScrollReveal } from '../../components/common/ScrollReveal';

export const PublicPartsCatalog: React.FC = () => {
  const [parts, setParts] = useState<PartPublicDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedPartForOrder, setSelectedPartForOrder] = useState<PartPublicDto | null>(null);

  const categories = [
    'ALL',
    'Washer Parts',
    'Valves & Piping',
    'Electronics',
    'Ironer Parts',
    'Dryer Parts',
    'Mechanical'
  ];

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const catParam = selectedCategory === 'ALL' ? undefined : selectedCategory;
      const data = await sparePartsService.getPublicCatalog(catParam, searchTerm || undefined);
      setParts(data);
    } catch {
      // Fallback sample catalog if backend offline
      setParts([
        { id: 1, partNumber: 'PRT-ELX-001', partName: 'Electrolux Washer Door Seal Gasket 28kg', category: 'Washer Parts', description: 'Heavy-duty rubber door seal gasket for Electrolux commercial washers.', stockQuantity: 15, minimumStockQuantity: 5, defaultSellingPrice: 350.00, stockStatus: 'InStock', isActive: true, imageUrl: '/images/website/parts/generic-technical-part.svg', isFeatured: true },
        { id: 2, partNumber: 'PRT-ELX-002', partName: 'Electrolux Drain Valve Assembly 3 Inch', category: 'Washer Parts', description: '3-inch motorized drain valve assembly for industrial washing machines.', stockQuantity: 8, minimumStockQuantity: 3, defaultSellingPrice: 780.00, stockStatus: 'InStock', isActive: true, imageUrl: '/images/website/parts/generic-technical-part.svg', isFeatured: true },
        { id: 3, partNumber: 'PRT-ELX-003', partName: 'Electrolux Inverter Motor Control Board 5.5kW', category: 'Electronics', description: '5.5kW variable frequency drive (VFD) motor inverter board.', stockQuantity: 4, minimumStockQuantity: 2, defaultSellingPrice: 2450.00, stockStatus: 'InStock', isActive: true, imageUrl: '/images/website/parts/generic-technical-part.svg', isFeatured: true },
        { id: 4, partNumber: 'PRT-GRB-004', partName: 'Girbau HS-6028 Water Inlet Solenoid Valve', category: 'Valves & Piping', description: 'Dual inlet water solenoid valve for Girbau industrial washer-extractors.', stockQuantity: 20, minimumStockQuantity: 5, defaultSellingPrice: 420.00, stockStatus: 'InStock', isActive: true, imageUrl: '/images/website/parts/generic-technical-part.svg', isFeatured: true },
        { id: 5, partNumber: 'PRT-GRB-005', partName: 'Girbau Industrial Ironer Heating Element 12kW', category: 'Ironer Parts', description: '12kW electric heating element bar for flatwork ironers.', stockQuantity: 0, minimumStockQuantity: 2, defaultSellingPrice: 1850.00, stockStatus: 'OnOrder', isActive: true, imageUrl: '/images/website/parts/generic-technical-part.svg', isFeatured: false },
        { id: 6, partNumber: 'PRT-PRM-006', partName: 'Primus T24 Tumble Dryer Lint Screen Filter', category: 'Dryer Parts', description: 'Stainless steel mesh lint filter screen.', stockQuantity: 12, minimumStockQuantity: 4, defaultSellingPrice: 290.00, stockStatus: 'InStock', isActive: true, imageUrl: '/images/website/parts/generic-technical-part.svg', isFeatured: false },
        { id: 7, partNumber: 'PRT-PRM-007', partName: 'Primus High-Temperature Dryer Drive Belt 1850mm', category: 'Belts & Drive', description: 'Heat-resistant v-belt for commercial tumble dryers.', stockQuantity: 10, minimumStockQuantity: 3, defaultSellingPrice: 195.00, stockStatus: 'InStock', isActive: true, imageUrl: '/images/website/parts/generic-technical-part.svg', isFeatured: false },
        { id: 8, partNumber: 'PRT-LAP-008', partName: 'Lapauw Ironer Nomex Padding Felt Roller Wrap', category: 'Ironer Supplies', description: 'High-temperature Nomex felt wrap roll for commercial flatwork ironers.', stockQuantity: 3, minimumStockQuantity: 1, defaultSellingPrice: 3200.00, stockStatus: 'InStock', isActive: true, imageUrl: '/images/website/parts/generic-technical-part.svg', isFeatured: false },
        { id: 9, partNumber: 'PRT-LAV-009', partName: 'Lavamac Heavy Duty Bearing Kit & Shaft Seal', category: 'Mechanical', description: 'Complete main drum shaft bearing housing and seal set.', stockQuantity: 5, minimumStockQuantity: 2, defaultSellingPrice: 1450.00, stockStatus: 'InStock', isActive: true, imageUrl: '/images/website/parts/generic-technical-part.svg', isFeatured: false }
      ]);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, searchTerm]);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const featuredParts = parts.filter((p) => p.isFeatured || p.id <= 3).slice(0, 3);

  return (
    <div className="space-y-16 pb-20">
      {/* 1. HERO HEADER */}
      <section className="bg-[#0B1528] text-white py-16 border-b border-slate-800 relative overflow-hidden">
        <div 
          className="absolute inset-0 opacity-15 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/website/home/magnavolt-home-parts.png')" }}
        />
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-4">
            <div className="inline-block bg-[#E09C47] text-slate-950 font-extrabold text-[11px] uppercase tracking-widest px-3 py-1 rounded-xs">
              SPARE PARTS CATALOG //
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display text-white">
              Commercial Spare Parts Catalog
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed font-normal">
              Browse replacement spare parts for commercial laundry equipment, flatwork ironers, and industrial machinery across the UAE. Submit your order directly to the MAGNAVOLT ERP system for technical review and dispatch.
            </p>
          </div>
        </ScrollReveal>
      </section>

      {/* 2. REAL-DATA FEATURED SPARE PARTS SECTION */}
      {selectedCategory === 'ALL' && !searchTerm && featuredParts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <ScrollReveal>
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-3">
              <Star className="w-4 h-4 text-[#E09C47] fill-[#E09C47]" />
              <h2 className="text-xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
                Featured Spare Parts
              </h2>
              <span className="text-xs font-mono text-slate-500 font-bold ml-2">ESSENTIAL OEM COMPONENTS</span>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredParts.map((part, idx) => (
              <ScrollReveal key={`feat-${part.id}`} delayMs={idx * 50} className="flex">
                <div
                  className="bg-white rounded-xs border border-slate-300 hover:border-slate-400 shadow-xs flex flex-col justify-between overflow-hidden group transition-colors w-full"
                >
                  {/* Visual Image Container 4:3 */}
                  <div className="w-full aspect-[4/3] bg-[#0B1528] overflow-hidden relative flex items-center justify-center p-3 border-b border-slate-200">
                    <img
                      src={part.imageUrl || '/images/website/parts/generic-technical-part.svg'}
                      alt={part.partName}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 opacity-90"
                    />
                    <span className="absolute top-3 left-3 bg-[#E09C47] text-slate-950 text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded-xs">
                      FEATURED
                    </span>
                  </div>

                  <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase font-mono text-[#E09C47] bg-amber-50 px-2 py-0.5 rounded-xs border border-amber-200">
                          {part.partNumber}
                        </span>
                        <span className="text-[10px] font-bold uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-xs border border-emerald-200">
                          {part.stockQuantity > 0 ? 'AVAILABLE' : 'AVAILABLE ON REQUEST'}
                        </span>
                      </div>

                      <h3 className="text-sm font-extrabold text-slate-900 uppercase font-display leading-snug group-hover:text-[#E09C47] transition-colors">
                        {part.partName}
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-2">
                        {part.description || 'Commercial technical spare part.'}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold font-mono uppercase block">Catalog Price</span>
                        <span className="text-sm font-extrabold text-slate-900 font-mono">
                          {part.defaultSellingPrice > 0 ? `AED ${part.defaultSellingPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : 'Price on Request'}
                        </span>
                      </div>

                      <button
                        onClick={() => setSelectedPartForOrder(part)}
                        className="bg-[#0B1528] hover:bg-slate-800 text-white px-3.5 py-2 rounded-xs font-extrabold text-xs uppercase tracking-wider transition-all flex items-center shadow-xs"
                      >
                        ORDER PART <ArrowRight className="w-3.5 h-3.5 ml-1 text-[#E09C47]" />
                      </button>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}

      {/* 3. RESTRAINED SEARCH & RECTANGULAR CATEGORY FILTERING */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-4 rounded-xs border border-slate-200 shadow-xs">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search by part name, part number, or equipment category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xs border border-slate-300 text-xs font-mono focus:ring-1 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
              />
            </div>

            {/* Restrained Rectangular Category Filters */}
            <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 md:pb-0">
              <Filter className="w-4 h-4 text-slate-400 shrink-0 mr-1 hidden sm:block" />
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-xs text-xs font-mono font-bold uppercase tracking-wider whitespace-nowrap transition-colors border ${
                    selectedCategory === cat
                      ? 'bg-[#0B1528] text-white border-[#E09C47]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 4. REFINED MAIN SPARE PARTS GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          {loading ? (
            <div className="py-20 text-center text-slate-500 font-medium text-xs font-mono">
              Loading spare parts catalog...
            </div>
          ) : parts.length === 0 ? (
            <div className="bg-white p-12 rounded-xs border border-slate-200 text-center space-y-3">
              <Package className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-800 uppercase font-display">No Spare Parts Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No parts matched your search filter. Try clearing your search term or select a different category.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {parts.map((part, idx) => (
                <ScrollReveal key={part.id} delayMs={Math.min(idx * 40, 200)} className="flex">
                  <div
                    className="bg-white rounded-xs border border-slate-200 hover:border-slate-400 shadow-xs flex flex-col justify-between overflow-hidden group transition-colors w-full"
                  >
                    {/* Dedicated Image Area (Aspect 4:3) */}
                    <div className="w-full aspect-[4/3] bg-[#0B1528] overflow-hidden relative flex items-center justify-center p-3 border-b border-slate-200">
                      <img
                        src={part.imageUrl || '/images/website/parts/generic-technical-part.svg'}
                        alt={part.partName}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 opacity-90"
                      />
                      <span
                        className={`absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-xs border ${
                          part.stockQuantity > 0
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {part.stockQuantity > 0 ? 'AVAILABLE' : 'AVAILABLE ON REQUEST'}
                      </span>
                    </div>

                    <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-3">
                        {/* Category & Part Number Header */}
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#E09C47] font-mono bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-xs">
                            {part.partNumber}
                          </span>
                          <span className="text-[11px] font-bold text-slate-500 uppercase">{part.category}</span>
                        </div>

                        {/* Title */}
                        <h3 className="text-base font-extrabold text-slate-900 uppercase tracking-tight font-display group-hover:text-[#E09C47] transition-colors leading-snug">
                          {part.partName}
                        </h3>

                        {/* Description */}
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                          {part.description || 'Commercial technical spare part for laundry & industrial equipment.'}
                        </p>
                      </div>

                      {/* Footer Price & Order Action */}
                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold font-mono uppercase block">Unit Price</span>
                          <span className="text-base font-extrabold text-slate-900 font-mono">
                            {part.defaultSellingPrice > 0 ? `AED ${part.defaultSellingPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : 'Price on Request'}
                          </span>
                        </div>

                        <button
                          onClick={() => setSelectedPartForOrder(part)}
                          className="bg-[#0B1528] hover:bg-slate-800 text-white px-4 py-2.5 rounded-xs font-extrabold text-xs uppercase tracking-wider transition-all flex items-center shadow-xs"
                        >
                          ORDER PART <ArrowRight className="w-3.5 h-3.5 ml-1.5 text-[#E09C47]" />
                        </button>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          )}
        </ScrollReveal>
      </section>

      {/* ORDER MODAL */}
      {selectedPartForOrder && (
        <PublicPartOrderModal
          part={selectedPartForOrder}
          onClose={() => setSelectedPartForOrder(null)}
        />
      )}
    </div>
  );
};
