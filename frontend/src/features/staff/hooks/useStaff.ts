import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { staffService } from '../../../services/staffService';
import { CreateStaffMemberDto, UpdateStaffMemberDto } from '../../../types/staff.types';
import { useToastStore } from '../../../store/useToastStore';

export function useStaff(includeInactive: boolean = true) {
  return useQuery({
    queryKey: ['staff', includeInactive],
    queryFn: () => staffService.getAll(includeInactive),
    staleTime: 30000,
  });
}

export function useStaffDetail(id: number) {
  return useQuery({
    queryKey: ['staff', 'detail', id],
    queryFn: () => staffService.getById(id),
    enabled: !isNaN(id) && id > 0,
  });
}

export function useCreateStaff() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (data: CreateStaffMemberDto) => staffService.create(data),
    onSuccess: (newStaff) => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      addToast({
        type: 'success',
        title: 'Staff Member Registered',
        description: `${newStaff.staffName} added to engineering staff directory.`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to create staff member.';
      addToast({ type: 'error', title: 'Staff Creation Failed', description: msg });
    },
  });
}

export function useUpdateStaff() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateStaffMemberDto }) => staffService.update(id, data),
    onSuccess: (updatedStaff) => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      queryClient.invalidateQueries({ queryKey: ['staff', 'detail', updatedStaff.id] });
      addToast({
        type: 'success',
        title: 'Staff Profile Updated',
        description: `Profile for ${updatedStaff.staffName} updated.`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to update staff member.';
      addToast({ type: 'error', title: 'Update Failed', description: msg });
    },
  });
}

export function useDeleteStaff() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (id: number) => staffService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      addToast({
        type: 'success',
        title: 'Staff Member Deactivated',
        description: 'Staff profile marked as inactive.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to deactivate staff member.';
      addToast({ type: 'error', title: 'Deactivation Failed', description: msg });
    },
  });
}
