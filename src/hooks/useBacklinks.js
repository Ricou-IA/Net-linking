import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { backlinksService } from '@/services/backlinks.service';
import { useAuth } from '@/contexts/AuthContext';
import { projectKeys } from './useProjects';

export const backlinkKeys = {
  all: ['backlinks'],
  lists: () => [...backlinkKeys.all, 'list'],
  list: (projectId, filters) => [...backlinkKeys.lists(), { projectId, ...filters }],
};

export function useBacklinks(projectId, filters = {}) {
  const { orgId } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: backlinkKeys.list(projectId, filters),
    queryFn: async () => {
      const { data, count, error } = await backlinksService.getBacklinks(projectId, filters);
      if (error) throw new Error(error);
      return { data, count };
    },
    enabled: !!projectId,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: backlinkKeys.lists() });
    queryClient.invalidateQueries({ queryKey: projectKeys.anchors(projectId) });
    queryClient.invalidateQueries({ queryKey: projectKeys.domains(projectId) });
    queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
  };

  const createMutation = useMutation({
    mutationFn: (payload) => backlinksService.createBacklink(orgId, projectId, payload),
    onSuccess: invalidateAll,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...payload }) => backlinksService.updateBacklink(id, payload),
    onSuccess: invalidateAll,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => backlinksService.deleteBacklink(id),
    onSuccess: invalidateAll,
  });

  return { ...query, createMutation, updateMutation, deleteMutation };
}
