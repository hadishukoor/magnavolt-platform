import { useState } from 'react';
import {
  useParts,
  useCreatePart,
  useUpdatePart,
  useUpdateStockQuantity,
  useDeletePart,
} from '../../features/parts/hooks/useParts';
import { PartDto } from '../../types/part.types';
import { AdminPageHeader } from '../../components/layout/AdminPageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Dialog } from '../../components/ui/Dialog';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { exportCurrentPartsCatalog } from '../../utils/partTemplateExport';
import { ImportPartsModal } from '../../components/parts/ImportPartsModal';
import { SyncPartsModal } from '../../components/parts/SyncPartsModal';
import { StockMovementHistoryModal } from '../../components/parts/StockMovementHistoryModal';
import {
  Search,
  Filter,
  Plus,
  Package,
  AlertCircle,
  AlertTriangle,
  Edit,
  Trash2,
  Sliders,
  Download,
  FileSpreadsheet,
  RefreshCw,
  History,
} from 'lucide-react';

export function PartsList() {
  const { data: parts, isLoading, isError } = useParts();
  const createMutation = useCreatePart();
  const updateMutation = useUpdatePart();
  const updateStockMutation = useUpdateStockQuantity();
  const deleteMutation = useDeletePart();

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Dialog States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isSyncOpen, setIsSyncOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<PartDto | null>(null);
  const [stockTarget, setStockTarget] = useState<PartDto | null>(null);
  const [historyTarget, setHistoryTarget] = useState<PartDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PartDto | null>(null);

  const [stockReason, setStockReason] = useState<string>('Physical Stock Count Reconciliation');
  const [customReason, setCustomReason] = useState<string>('');
  const [stockNotes, setStockNotes] = useState<string>('');

  // Form State
  const [createForm, setCreateForm] = useState({
    partNumber: '',
    partName: '',
    category: 'Mechanical',
    description: '',
    stockQuantity: 10,
    minimumStockQuantity: 5,
    defaultSellingPriceAed: 150,
    imageUrl: '',
    isActive: true,
  });

  const [editForm, setEditForm] = useState({
    partNumber: '',
    partName: '',
    category: 'Mechanical',
    description: '',
    minimumStockQuantity: 5,
    defaultSellingPriceAed: 150,
    imageUrl: '',
    isActive: true,
  });

  const [newStockQty, setNewStockQty] = useState<number>(0);

  const categories = Array.from(new Set((parts || []).map((p) => p.category))).filter(Boolean);

  const filteredParts = (parts || []).filter((p) => {
    const matchesSearch =
      p.partNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.partName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = categoryFilter === 'ALL' || p.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const getStockStatusBadge = (p: PartDto) => {
    const status = typeof p.stockStatus === 'string' ? p.stockStatus : String(p.stockStatus);
    if (p.stockQuantity <= 0 || status === 'Critical' || status === 'OutOfStock' || status === '3') {
      return (
        <Badge variant="destructive" className="flex items-center space-x-1">
          <AlertCircle className="h-3 w-3 mr-1" /> Critical Out of Stock
        </Badge>
      );
    }
    if (p.stockQuantity <= p.minimumStockQuantity || status === 'LowStock') {
      return (
        <Badge variant="warning" className="flex items-center space-x-1">
          <AlertTriangle className="h-3 w-3 mr-1" /> Low Stock Warning
        </Badge>
      );
    }
    return <Badge variant="success">Sufficient Stock</Badge>;
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createMutation.mutateAsync({
      partNumber: createForm.partNumber,
      partName: createForm.partName,
      category: createForm.category,
      description: createForm.description || undefined,
      stockQuantity: Number(createForm.stockQuantity),
      minimumStockQuantity: Number(createForm.minimumStockQuantity),
      defaultSellingPriceAed: Number(createForm.defaultSellingPriceAed),
      imageUrl: createForm.imageUrl.trim() || undefined,
      isActive: createForm.isActive,
    });
    setIsCreateOpen(false);
    setCreateForm({
      partNumber: '',
      partName: '',
      category: 'Mechanical',
      description: '',
      stockQuantity: 10,
      minimumStockQuantity: 5,
      defaultSellingPriceAed: 150,
      imageUrl: '',
      isActive: true,
    });
  };

  const handleOpenEdit = (p: PartDto) => {
    setEditTarget(p);
    setEditForm({
      partNumber: p.partNumber,
      partName: p.partName,
      category: p.category,
      description: p.description || '',
      minimumStockQuantity: p.minimumStockQuantity,
      defaultSellingPriceAed: p.defaultSellingPriceAed,
      imageUrl: p.imageUrl || '',
      isActive: p.isActive,
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    await updateMutation.mutateAsync({
      id: editTarget.id,
      data: {
        partNumber: editForm.partNumber,
        partName: editForm.partName,
        category: editForm.category,
        description: editForm.description || undefined,
        minimumStockQuantity: Number(editForm.minimumStockQuantity),
        defaultSellingPriceAed: Number(editForm.defaultSellingPriceAed),
        imageUrl: editForm.imageUrl.trim() || undefined,
        isActive: editForm.isActive,
      },
    });
    setEditTarget(null);
  };

  const handleStockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockTarget) return;
    const effectiveReason = stockReason === 'Other' ? customReason.trim() : stockReason.trim();
    if (!effectiveReason) return;
    await updateStockMutation.mutateAsync({
      id: stockTarget.id,
      data: {
        stockQuantity: Number(newStockQty),
        reason: effectiveReason,
        notes: stockNotes.trim() || undefined,
      },
    });
    setStockTarget(null);
  };

  const handleDeleteSubmit = async () => {
    if (!deleteTarget) return;
    await deleteMutation.mutateAsync(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Spare Parts Inventory Catalog"
        subtitle="Commercial Laundry Machinery OEM Spare Parts & Stock Thresholds Ledger"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => exportCurrentPartsCatalog(parts || [])}
              className="border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-bold shadow-xs flex items-center space-x-1.5 cursor-pointer"
            >
              <Download className="h-4 w-4 text-slate-500" />
              <span>Export Catalog</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsSyncOpen(true)}
              className="border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-bold shadow-xs flex items-center space-x-1.5 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4 text-blue-600" />
              <span>Sync Updates</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsImportOpen(true)}
              className="border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-bold shadow-xs flex items-center space-x-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
              <span>Import New Only</span>
            </Button>

            <Button
              onClick={() => setIsCreateOpen(true)}
              size="sm"
              className="bg-brand-orange hover:bg-[#CD832A] text-white font-bold cursor-pointer"
            >
              <Plus className="h-4 w-4 mr-1.5" /> Catalog New Part
            </Button>
          </div>
        }
      />

      {/* Filter Bar */}
      <Card className="border-slate-200/90 shadow-xs bg-white">
        <CardContent className="p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search part #, name, description..."
              className="pl-9 h-10 text-sm w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 w-full md:w-auto">
            <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Filter className="h-4 w-4 text-slate-400" />
              <span>Category:</span>
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full sm:w-auto h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs text-slate-700 font-semibold focus:ring-2 focus:ring-slate-900 focus:outline-none"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Table & Mobile Inventory Cards */}
      <Card className="border-slate-200 shadow-xs bg-white">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold text-slate-900">
            Inventory Parts Ledger ({filteredParts.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4">
              <SkeletonTable rows={6} />
            </div>
          ) : isError ? (
            <div className="p-8 text-center text-xs text-red-600 space-y-2">
              <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
              <p className="font-bold">Failed to load spare parts catalog from backend.</p>
            </div>
          ) : filteredParts.length > 0 ? (
            <>
              {/* Desktop Operational Ledger */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-y border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Part #</th>
                      <th className="py-3 px-4">Part Name</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3 text-center">Stock Qty</th>
                      <th className="py-3 px-3 text-center">Min Qty</th>
                      <th className="py-3 px-4 text-right">Selling Price (AED)</th>
                      <th className="py-3 px-4 text-center">Stock Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredParts.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">{p.partNumber}</td>
                        <td className="py-3 px-4">
                          <div className="flex flex-col">
                            <span className="font-semibold text-slate-900">{p.partName}</span>
                            {p.description && <span className="text-[11px] text-slate-500 truncate max-w-xs">{p.description}</span>}
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="inline-block bg-slate-100 text-slate-800 font-semibold px-2 py-0.5 rounded text-[11px]">
                            {p.category}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center font-bold font-mono text-sm whitespace-nowrap">{p.stockQuantity}</td>
                        <td className="py-3 px-3 text-center font-mono text-slate-500 whitespace-nowrap">{p.minimumStockQuantity}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                          {p.defaultSellingPriceAed.toFixed(2)} AED
                        </td>
                        <td className="py-3 px-4 text-center whitespace-nowrap">{getStockStatusBadge(p)}</td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-0.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setHistoryTarget(p)}
                            className="h-8 px-2 text-indigo-600 hover:bg-indigo-50"
                            title="View Stock Movement History"
                          >
                            <History className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setStockTarget(p);
                              setNewStockQty(p.stockQuantity);
                              setStockReason('Physical Stock Count Reconciliation');
                              setCustomReason('');
                              setStockNotes('');
                            }}
                            className="h-8 px-2 text-amber-600 hover:bg-amber-50"
                            title="Adjust Stock Quantity"
                          >
                            <Sliders className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleOpenEdit(p)}
                            className="h-8 px-2 text-slate-600 hover:text-slate-900"
                            title="Edit Part Details"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeleteTarget(p)}
                            className="h-8 px-2 text-red-600 hover:bg-red-50"
                            title="Soft Delete Part"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Purpose-Built Inventory Cards */}
              <div className="block lg:hidden divide-y divide-slate-100">
                {filteredParts.map((p) => (
                  <div key={p.id} className="p-4 bg-white space-y-3">
                    {/* Top Bar: Part # & Prominent Stock Status Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-slate-900 text-sm tracking-tight">{p.partNumber}</span>
                      <div>{getStockStatusBadge(p)}</div>
                    </div>

                    {/* Part Name & Optional Description */}
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{p.partName}</h4>
                      {p.description && (
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{p.description}</p>
                      )}
                    </div>

                    {/* Category & Selling Price */}
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-block bg-slate-100 text-slate-800 font-semibold px-2.5 py-0.5 rounded text-[11px]">
                        {p.category}
                      </span>
                      <div className="text-right">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Selling Price</span>
                        <span className="font-mono font-bold text-slate-900 text-sm">
                          AED {p.defaultSellingPriceAed.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Stock Metrics Box */}
                    <div className="bg-slate-50 rounded-lg p-2.5 grid grid-cols-2 gap-2 text-xs border border-slate-100">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 block">Stock Qty</span>
                        <span className="font-mono font-extrabold text-slate-900 text-sm">
                          {p.stockQuantity} <span className="text-xs font-normal text-slate-500">units</span>
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 block">Min Threshold</span>
                        <span className="font-mono font-semibold text-slate-700 text-sm">
                          {p.minimumStockQuantity} <span className="text-xs font-normal text-slate-500">units</span>
                        </span>
                      </div>
                    </div>

                    {/* Touch-Friendly Actions Row */}
                    <div className="grid grid-cols-4 gap-2 pt-1 border-t border-slate-100">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setHistoryTarget(p)}
                        className="h-9 px-1.5 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-100 border-indigo-200 text-xs font-semibold flex items-center justify-center space-x-1"
                        title="View Stock Movement History"
                      >
                        <History className="h-3.5 w-3.5" />
                        <span className="text-[11px]">History</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setStockTarget(p);
                          setNewStockQty(p.stockQuantity);
                          setStockReason('Physical Stock Count Reconciliation');
                          setCustomReason('');
                          setStockNotes('');
                        }}
                        className="h-9 px-1.5 text-amber-700 bg-amber-50/50 hover:bg-amber-100 border-amber-200 text-xs font-semibold flex items-center justify-center space-x-1"
                        title="Adjust Stock Quantity"
                      >
                        <Sliders className="h-3.5 w-3.5" />
                        <span className="text-[11px]">Adjust</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleOpenEdit(p)}
                        className="h-9 px-1.5 text-slate-700 bg-slate-50 hover:bg-slate-100 border-slate-200 text-xs font-semibold flex items-center justify-center space-x-1"
                        title="Edit Part Details"
                      >
                        <Edit className="h-3.5 w-3.5" />
                        <span className="text-[11px]">Edit</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setDeleteTarget(p)}
                        className="h-9 px-1.5 text-red-600 bg-red-50/50 hover:bg-red-100 border-red-200 text-xs font-semibold flex items-center justify-center space-x-1"
                        title="Soft Delete Part"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="text-[11px]">Delete</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500 space-y-2">
              <Package className="mx-auto h-8 w-8 text-slate-300" />
              <p className="font-semibold text-slate-700">No Spare Parts Cataloged</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal 1: Create Part */}
      <Dialog isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Catalog New OEM Spare Part">
        <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Part #</label>
              <Input
                type="text"
                required
                placeholder="e.g. PRT-VALVE-01"
                value={createForm.partNumber}
                onChange={(e) => setCreateForm({ ...createForm, partNumber: e.target.value })}
                className="h-9 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Part Name</label>
              <Input
                type="text"
                required
                placeholder="e.g. Solenoid Water Inlet Valve"
                value={createForm.partName}
                onChange={(e) => setCreateForm({ ...createForm, partName: e.target.value })}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <Input
                type="text"
                required
                placeholder="e.g. Valves / Electrical"
                value={createForm.category}
                onChange={(e) => setCreateForm({ ...createForm, category: e.target.value })}
                className="h-9 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Selling Price (AED)</label>
              <Input
                type="number"
                step="0.01"
                min={0}
                value={createForm.defaultSellingPriceAed}
                onChange={(e) => setCreateForm({ ...createForm, defaultSellingPriceAed: Number(e.target.value) })}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Stock Qty</label>
              <Input
                type="number"
                min={0}
                value={createForm.stockQuantity}
                onChange={(e) => setCreateForm({ ...createForm, stockQuantity: Number(e.target.value) })}
                className="h-9 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Minimum Stock Threshold</label>
              <Input
                type="number"
                min={1}
                value={createForm.minimumStockQuantity}
                onChange={(e) => setCreateForm({ ...createForm, minimumStockQuantity: Number(e.target.value) })}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description (Optional)</label>
            <Input
              type="text"
              placeholder="e.g. 240V 50Hz Dual Solenoid Valve for Primus Washers"
              value={createForm.description}
              onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
              className="h-9 text-xs"
            />
          </div>

          {/* Product Image Upload / URL & Live Preview */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="block text-xs font-extrabold uppercase text-slate-700 font-mono">PRODUCT IMAGE MANAGEMENT</label>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-3 w-full aspect-square bg-[#0B1528] rounded border border-slate-200 overflow-hidden flex items-center justify-center p-2">
                <img
                  src={createForm.imageUrl || '/images/website/parts/generic-technical-part.svg'}
                  alt="Product Preview"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="sm:col-span-9 space-y-2">
                <Input
                  type="text"
                  placeholder="Image URL / Path (e.g. /images/website/parts/valve.png)"
                  value={createForm.imageUrl}
                  onChange={(e) => setCreateForm({ ...createForm, imageUrl: e.target.value })}
                  className="h-9 text-xs font-mono"
                />
                <div className="flex gap-2">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setCreateForm({ ...createForm, imageUrl: reader.result as string });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="h-8 text-[11px] text-slate-500 cursor-pointer"
                  />
                  {createForm.imageUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setCreateForm({ ...createForm, imageUrl: '' })}
                      className="h-8 text-[11px] text-rose-600 hover:bg-rose-50"
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" className="bg-magnavolt-navy hover:bg-slate-800 text-white" isLoading={createMutation.isPending}>
              Catalog Part
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 2: Edit Part */}
      <Dialog isOpen={!!editTarget} onClose={() => setEditTarget(null)} title={`Edit Part — ${editTarget?.partNumber || ''}`}>
        <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Part #</label>
              <Input
                type="text"
                required
                value={editForm.partNumber}
                onChange={(e) => setEditForm({ ...editForm, partNumber: e.target.value })}
                className="h-9 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Part Name</label>
              <Input
                type="text"
                required
                value={editForm.partName}
                onChange={(e) => setEditForm({ ...editForm, partName: e.target.value })}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <Input
                type="text"
                required
                value={editForm.category}
                onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                className="h-9 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Selling Price (AED)</label>
              <Input
                type="number"
                step="0.01"
                min={0}
                value={editForm.defaultSellingPriceAed}
                onChange={(e) => setEditForm({ ...editForm, defaultSellingPriceAed: Number(e.target.value) })}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Minimum Stock Threshold</label>
            <Input
              type="number"
              min={1}
              value={editForm.minimumStockQuantity}
              onChange={(e) => setEditForm({ ...editForm, minimumStockQuantity: Number(e.target.value) })}
              className="h-9 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description (Optional)</label>
            <Input
              type="text"
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              className="h-9 text-xs"
            />
          </div>

          {/* Product Image Upload / URL & Live Preview */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="block text-xs font-extrabold uppercase text-slate-700 font-mono">PRODUCT IMAGE MANAGEMENT</label>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-3 w-full aspect-square bg-[#0B1528] rounded border border-slate-200 overflow-hidden flex items-center justify-center p-2">
                <img
                  src={editForm.imageUrl || '/images/website/parts/generic-technical-part.svg'}
                  alt="Product Preview"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="sm:col-span-9 space-y-2">
                <Input
                  type="text"
                  placeholder="Image URL / Path (e.g. /images/website/parts/valve.png)"
                  value={editForm.imageUrl}
                  onChange={(e) => setEditForm({ ...editForm, imageUrl: e.target.value })}
                  className="h-9 text-xs font-mono"
                />
                <div className="flex gap-2">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setEditForm({ ...editForm, imageUrl: reader.result as string });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="h-8 text-[11px] text-slate-500 cursor-pointer"
                  />
                  {editForm.imageUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditForm({ ...editForm, imageUrl: '' })}
                      className="h-8 text-[11px] text-rose-600 hover:bg-rose-50"
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" className="bg-magnavolt-navy hover:bg-slate-800 text-white" isLoading={updateMutation.isPending}>
              Update Part Details
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 3: Adjust Stock Quantity */}
      <Dialog isOpen={!!stockTarget} onClose={() => setStockTarget(null)} title={`Adjust Stock Quantity — ${stockTarget?.partNumber || ''}`}>
        <form onSubmit={handleStockSubmit} className="space-y-4 pt-2">
          {stockTarget && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-3 gap-2 text-center text-xs">
              <div>
                <span className="text-slate-400 block font-medium">Current Stock</span>
                <span className="text-sm font-bold font-mono text-slate-700">{stockTarget.stockQuantity}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">New Stock</span>
                <span className="text-sm font-bold font-mono text-slate-900">{newStockQty}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Difference</span>
                {(() => {
                  const delta = Number(newStockQty) - stockTarget.stockQuantity;
                  return (
                    <span
                      className={`text-sm font-bold font-mono ${
                        delta > 0
                          ? 'text-emerald-600'
                          : delta < 0
                          ? 'text-rose-600'
                          : 'text-slate-500'
                      }`}
                    >
                      {delta > 0 ? `+${delta}` : delta}
                    </span>
                  );
                })()}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              New Stock Quantity On-Hand <span className="text-rose-500">*</span>
            </label>
            <Input
              type="number"
              min={0}
              required
              value={newStockQty}
              onChange={(e) => setNewStockQty(Number(e.target.value))}
              className="h-9 text-xs font-mono font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Reason for Adjustment <span className="text-rose-500">*</span>
            </label>
            <select
              value={stockReason}
              onChange={(e) => setStockReason(e.target.value)}
              className="w-full h-9 rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 shadow-xs focus:outline-none focus:ring-1 focus:ring-navy-500"
            >
              <option value="Physical Stock Count Reconciliation">Physical Stock Count Reconciliation</option>
              <option value="Supplier Delivery Received">Supplier Delivery Received</option>
              <option value="Damaged / Defective Stock Scrapped">Damaged / Defective Stock Scrapped</option>
              <option value="Returned Item from Field Job">Returned Item from Field Job</option>
              <option value="Inventory Audit Correction">Inventory Audit Correction</option>
              <option value="Other">Other (Custom Reason)</option>
            </select>
          </div>

          {stockReason === 'Other' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Custom Reason Description <span className="text-rose-500">*</span>
              </label>
              <Input
                type="text"
                required
                placeholder="Specify reason for manual adjustment..."
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Additional Notes (Optional)
            </label>
            <Input
              type="text"
              placeholder="e.g. Verified by Storekeeper, Bin A4"
              value={stockNotes}
              onChange={(e) => setStockNotes(e.target.value)}
              className="h-9 text-xs"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setStockTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" className="bg-magnavolt-accent hover:bg-amber-600 text-white font-bold" isLoading={updateStockMutation.isPending}>
              Record Stock Adjustment
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Modal 4: Soft Delete Confirmation */}
      <Dialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title={`Soft Delete Part — ${deleteTarget?.partNumber || ''}`}>
        <div className="space-y-4 pt-2">
          <p className="text-xs text-slate-600">
            Are you sure you want to mark <strong className="text-slate-900">{deleteTarget?.partName}</strong> as inactive? This part will no longer appear in active service request selections.
          </p>
          <div className="flex justify-end space-x-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDeleteSubmit} isLoading={deleteMutation.isPending}>
              Soft Delete Part
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Modal 5: Excel Bulk Import Catalog Modal (New Only) */}
      <ImportPartsModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        existingParts={parts || []}
      />

      {/* Modal 6: Catalog Synchronization Modal (Update + Create + Stock Diff) */}
      <SyncPartsModal
        isOpen={isSyncOpen}
        onClose={() => setIsSyncOpen(false)}
        existingParts={parts || []}
      />

      {/* Modal 7: Stock Movement History Modal */}
      <StockMovementHistoryModal
        isOpen={!!historyTarget}
        onClose={() => setHistoryTarget(null)}
        part={historyTarget}
      />
    </div>
  );
}
