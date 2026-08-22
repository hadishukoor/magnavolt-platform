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
        description: newStaff.hasAccount
          ? `Technician ${newStaff.staffName} and login account '${newStaff.username}' created successfully.`
          : `Staff engineer ${newStaff.staffName} registered successfully.`,
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || error.response?.data?.error || 'Failed to create staff member.';
      addToast({ type: 'error', title: 'Registration Failed', description: msg });
    },
  });
}

export function useUpdateStaff() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateStaffMemberDto }) => staffService.update(id, data),
    onSuccess: (updatedStaff, variables) => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      queryClient.invalidateQueries({ queryKey: ['staff', 'detail', updatedStaff.id] });
      const passwordReset = Boolean(variables.data.password && variables.data.password.trim().length > 0);
      addToast({
        type: 'success',
        title: 'Staff Profile Updated',
        description: passwordReset
          ? 'Technician profile and login password updated successfully.'
          : 'Technician profile updated successfully.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || error.response?.data?.error || 'Failed to update staff member.';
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

export function useRevokeStaffSessions() {
  const queryClient = useQueryClient();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: (id: number) => staffService.revokeSessions(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      queryClient.invalidateQueries({ queryKey: ['activeSessions'] });
      addToast({
        type: 'success',
        title: 'Active Sessions Revoked',
        description: 'All mobile and browser sessions for this technician were terminated.',
      });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || error.response?.data?.error || 'Failed to revoke technician sessions.';
      addToast({ type: 'error', title: 'Revocation Failed', description: msg });
    },
  });
}
