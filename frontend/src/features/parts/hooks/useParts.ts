import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { partService } from '../../../services/partService';
import {
  CreatePartDto,
  UpdatePartDto,
  UpdateStockQuantityDto,
  BulkCreatePartsDto,
  BulkSyncPartsDto,
} from '../../../types/part.types';
import { useToastStore } from '../../../store/useToastStore';

export function useParts() {
  return useQuery({
    queryKey: ['parts'],
    queryFn: partService.getAll,
    staleTime: 30000,
  });
}

export function usePartDetail(id: number) {
  return useQuery({
    queryKey: ['parts', id],
    queryFn: () => partService.getById(id),
    enabled: !isNaN(id) && id > 0,
  });
}

export function useCreatePart() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (data: CreatePartDto) => partService.create(data),
    onSuccess: (newPart) => {
      queryClient.invalidateQueries({ queryKey: ['parts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Spare Part Cataloged',
        description: `Part ${newPart.partNumber} created successfully.`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to create spare part.';
      addToast({ type: 'error', title: 'Part Creation Failed', description: msg });
    },
  });
}

export function useBulkImportParts() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (data: BulkCreatePartsDto) => partService.bulkImport(data),
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ['parts'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        addToast({
          type: 'success',
          title: 'Catalog Import Succeeded',
          description: `Successfully imported ${res.totalImported} new spare parts to the inventory catalog.`,
        });
      }
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to bulk import spare parts.';
      addToast({ type: 'error', title: 'Bulk Import Failed', description: msg });
    },
  });
}

export function useBulkSyncParts() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (data: BulkSyncPartsDto) => partService.bulkSync(data),
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ['parts'] });
        queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        addToast({
          type: 'success',
          title: 'Catalog Synchronized',
          description: `Successfully synced catalog: ${res.createdCount} created, ${res.updatedCount} updated (${res.inventoryChangedCount} stock updates), ${res.unchangedCount} unchanged.`,
        });
      }
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to synchronize spare parts catalog.';
      addToast({ type: 'error', title: 'Catalog Sync Failed', description: msg });
    },
  });
}

export function useUpdatePart() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdatePartDto }) => partService.update(id, data),
    onSuccess: (updatedPart) => {
      queryClient.invalidateQueries({ queryKey: ['parts'] });
      queryClient.invalidateQueries({ queryKey: ['parts', updatedPart.id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Spare Part Updated',
        description: `Part ${updatedPart.partNumber} updated successfully.`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to update spare part.';
      addToast({ type: 'error', title: 'Update Failed', description: msg });
    },
  });
}

export function usePartStockMovements(id: number | null) {
  return useQuery({
    queryKey: ['parts', id, 'movements'],
    queryFn: () => (id ? partService.getStockMovements(id) : Promise.resolve([])),
    enabled: typeof id === 'number' && !isNaN(id) && id > 0,
  });
}

export function useUpdateStockQuantity() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateStockQuantityDto }) => partService.updateStock(id, data),
    onSuccess: (updatedPart) => {
      queryClient.invalidateQueries({ queryKey: ['parts'] });
      queryClient.invalidateQueries({ queryKey: ['parts', updatedPart.id] });
      queryClient.invalidateQueries({ queryKey: ['parts', updatedPart.id, 'movements'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Stock Quantity Adjusted',
        description: `Part ${updatedPart.partNumber} inventory adjusted to ${updatedPart.stockQuantity} units.`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to adjust stock quantity.';
      addToast({ type: 'error', title: 'Stock Adjustment Failed', description: msg });
    },
  });
}

export function useDeletePart() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (id: number) => partService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      addToast({
        type: 'success',
        title: 'Part Soft-Deleted',
        description: 'Spare part marked as inactive.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to delete spare part.';
      addToast({ type: 'error', title: 'Deletion Failed', description: msg });
    },
  });
}
