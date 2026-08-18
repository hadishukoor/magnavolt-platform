import { useState, useMemo } from 'react';
import { useParts } from '../../features/parts/hooks/useParts';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import {
  Package,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Tag,
} from 'lucide-react';

export function TechnicianPartsCatalog() {
  const { data: parts, isLoading, isError, refetch } = useParts();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const categories = useMemo(() => {
    if (!parts) return [];
    const cats = new Set<string>();
    parts.forEach((p) => {
      if (p.category) cats.add(p.category);
    });
    return Array.from(cats);
  }, [parts]);

  const filteredParts = useMemo(() => {
    if (!parts) return [];

    return parts.filter((part) => {
      // Category filter
      if (selectedCategory !== 'ALL' && part.category !== selectedCategory) {
        return false;
      }

      // Search filter
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      const name = (part.partName || '').toLowerCase();
      const num = (part.partNumber || '').toLowerCase();
      const cat = (part.category || '').toLowerCase();

      return name.includes(term) || num.includes(term) || cat.includes(term);
    });
  }, [parts, selectedCategory, searchTerm]);

  const getStockBadge = (stockQty: number, minQty: number, status?: any) => {
    const s = String(status || '').toLowerCase();
    if (stockQty <= 0 || s === 'outofstock' || s === 'critical') {
      return (
        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200">
          <XCircle className="h-2.5 w-2.5" />
          <span>OUT OF STOCK (0)</span>
        </span>
      );
    }
    if (stockQty <= minQty || s === 'lowstock') {
      return (
        <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200">
          <AlertTriangle className="h-2.5 w-2.5" />
          <span>LOW STOCK ({stockQty})</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="h-2.5 w-2.5" />
        <span>IN STOCK ({stockQty})</span>
      </span>
    );
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Breadcrumbs Navigation */}
      <Breadcrumbs items={[{ label: 'Field Operations', path: '/tech/jobs' }, { label: 'Spare Parts Catalog' }]} />

      {/* Header */}
      <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2.5 mb-1">
          <Package className="h-6 w-6 text-[#E09C47]" />
          <span>Spare Parts Catalog & Inventory Lookup</span>
        </h1>
        <p className="text-xs text-slate-500">
          Search genuine OEM replacement components, verified part numbers, and warehouse stock levels.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search part name, OEM part #, category..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-md text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 shadow-sm transition-colors"
          />
        </div>

        {/* Category Pills */}
        <div className="relative flex items-center">
          <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-hide py-1 pr-6 sm:pr-0 w-full">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex-shrink-0 ${
                selectedCategory === 'ALL'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex-shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-slate-50 to-transparent sm:hidden" />
        </div>
      </div>

      {/* Parts Feed */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center text-slate-500 text-sm font-medium">
          Loading spare parts catalog...
        </div>
      ) : isError ? (
        <div className="bg-white rounded-xl border border-rose-200 shadow-sm p-8 text-center bg-rose-50/50">
          <p className="text-sm text-rose-700 font-bold">Failed to fetch spare parts catalog.</p>
          <button
            onClick={() => refetch()}
            className="mt-3 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs text-white font-bold"
          >
            Retry Connection
          </button>
        </div>
      ) : filteredParts.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
          <CheckCircle2 className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Spare Parts Found</h3>
          <p className="text-sm text-slate-500 mt-1">
            {searchTerm ? 'No components match your search.' : 'The warehouse parts catalog is empty.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredParts.map((part) => (
            <div
              key={part.id}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 flex flex-col justify-between transition-all shadow-sm hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono font-black text-xs text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    {part.partNumber}
                  </span>
                  <div>{getStockBadge(part.stockQuantity, part.minimumStockQuantity, part.stockStatus)}</div>
                </div>

                <h3 className="font-bold text-slate-900 text-sm mb-1">{part.partName}</h3>
                {part.category && (
                  <div className="text-[11px] text-slate-500 flex items-center space-x-1 mb-2 font-medium">
                    <Tag className="h-3 w-3 text-slate-400" />
                    <span>{part.category}</span>
                  </div>
                )}

                {part.description && (
                  <p className="text-xs text-slate-600 line-clamp-2 mb-3 leading-relaxed">
                    {part.description}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Selling Price</div>
                  <div className="text-sm font-black text-slate-900 font-mono">
                    {(part.defaultSellingPriceAed || 0).toFixed(2)} AED
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">Location</div>
                  <div className="text-xs font-bold text-slate-700">Warehouse Central</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

