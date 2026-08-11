import React, { useState, useEffect, useCallback } from 'react';
import { Search, Filter, Package, Star, Phone } from 'lucide-react';
import { PartPublicDto, sparePartsService } from '../../services/sparePartsService';
import { PublicPartOrderModal } from '../../components/public/PublicPartOrderModal';
import { SparePartCard } from '../../components/public/SparePartCard';
import { useCompany } from '../../hooks/useCompany';

export const PublicPartsCatalog: React.FC = () => {
  const { displayPhone, telPhone, whatsAppUrl } = useCompany();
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-4">
          <div className="inline-flex items-center space-x-2.5 text-xs font-mono font-bold uppercase tracking-widest text-[#E09C47] border-l-2 border-[#E09C47] pl-3 py-0.5">
            <span>SPARE PARTS CATALOG //</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display text-white">
            Commercial Spare Parts Catalog
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed font-normal">
            Browse replacement spare parts for commercial laundry equipment, flatwork ironers, and industrial machinery across the UAE. Submit your request for the components you need for technical review and dispatch.
          </p>
        </div>
      </section>

      {/* 2. REAL-DATA FEATURED SPARE PARTS SECTION */}
      {selectedCategory === 'ALL' && !searchTerm && featuredParts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center space-x-2 border-b border-slate-200 pb-3">
            <Star className="w-4 h-4 text-[#E09C47] fill-[#E09C47]" />
            <h2 className="text-xl font-extrabold uppercase text-slate-900 font-display tracking-tight">
              Featured Spare Parts
            </h2>
            <span className="text-xs font-mono text-slate-500 font-bold ml-2">ESSENTIAL SPARE PARTS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredParts.map((part) => (
              <SparePartCard
                key={`feat-${part.id}`}
                part={part}
                isFeaturedCard={true}
                onOrderClick={setSelectedPartForOrder}
              />
            ))}
          </div>
        </section>
      )}

      {/* 3. SEARCH & CATEGORY FILTERING */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-4 rounded-xs border border-slate-200 shadow-xs">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search by part name, part number, or equipment category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-md border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-[#E09C47] focus:border-[#E09C47] focus:outline-none"
            />
          </div>

          {/* Category Filters */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 md:pb-0">
            <Filter className="w-4 h-4 text-slate-400 shrink-0 mr-1 hidden sm:block" />
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-md text-xs font-mono font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#E09C47] border ${
                  selectedCategory === cat
                    ? 'bg-[#0B1528] text-[#E09C47] border-[#E09C47] shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. MAIN SPARE PARTS GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
            {parts.map((part) => (
              <SparePartCard
                key={part.id}
                part={part}
                onOrderClick={setSelectedPartForOrder}
              />
            ))}
          </div>
        )}
      </section>

      {/* 5. CONTEXTUAL ASSISTANCE / CONTACT CTA STRIP (RELOCATED AFTER CATALOG GRID) */}
      {displayPhone && telPhone && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#0B1528] text-white p-6 sm:p-8 rounded-md border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold text-[#E09C47] uppercase tracking-widest block">
                PARTS TECHNICAL SUPPORT //
              </span>
              <h3 className="text-base font-extrabold uppercase font-display text-white">
                Need assistance identifying a part number or checking urgent availability?
              </h3>
              <p className="text-xs text-slate-300">
                Our parts administration desk can verify OEM component compatibility and expedite urgent orders.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0 pt-2 md:pt-0">
              <a
                href={`tel:${telPhone}`}
                aria-label={`Call MAGNAVOLT Parts Desk directly at ${displayPhone}`}
                className="inline-flex items-center justify-center bg-[#E09C47] hover:bg-amber-500 text-slate-950 font-extrabold font-mono text-xs uppercase tracking-wider px-4 py-2.5 rounded-md shrink-0 transition-colors shadow-xs"
              >
                <Phone className="w-3.5 h-3.5 mr-1.5 text-slate-950" />
                <span>CALL PARTS DESK</span>
              </a>
              {whatsAppUrl && (
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp Parts Desk"
                  className="inline-flex items-center justify-center bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold font-mono text-xs uppercase tracking-wider px-4 py-2.5 rounded-md shrink-0 transition-colors shadow-xs"
                >
                  <span>WHATSAPP CHAT</span>
                </a>
              )}
            </div>
          </div>
        </section>
      )}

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
