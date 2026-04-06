import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectsService } from '@/services/projects.service';
import { useAuth } from '@/contexts/AuthContext';

export const projectKeys = {
  all: ['projects'],
  lists: () => [...projectKeys.all, 'list'],
  list: (orgId, filters) => [...projectKeys.lists(), { orgId, ...filters }],
  detail: (id) => [...projectKeys.all, 'detail', id],
  anchors: (id) => [...projectKeys.all, 'anchors', id],
  domains: (id) => [...projectKeys.all, 'domains', id],
};

export function useProjects(filters = {}) {
  const { orgId } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: projectKeys.list(orgId, filters),
    queryFn: async () => {
      const { data, error } = await projectsService.getProjects(orgId, filters);
      if (error) throw new Error(error);
      return data;
    },
    enabled: !!orgId,
  });

  const createMutation = useMutation({
    mutationFn: (payload) => projectsService.createProject(orgId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectKeys.lists() }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...payload }) => projectsService.updateProject(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectKeys.lists() }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => projectsService.deleteProject(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: projectKeys.lists() }),
  });

  return { ...query, createMutation, updateMutation, deleteMutation };
}

export function useProject(projectId) {
  return useQuery({
    queryKey: projectKeys.detail(projectId),
    queryFn: async () => {
      const { data, error } = await projectsService.getProject(projectId);
      if (error) throw new Error(error);
      return data;
    },
    enabled: !!projectId,
  });
}

export function useAnchorDistribution(projectId) {
  return useQuery({
    queryKey: projectKeys.anchors(projectId),
    queryFn: async () => {
      const { data, error } = await projectsService.getAnchorDistribution(projectId);
      if (error) throw new Error(error);
      return data;
    },
    enabled: !!projectId,
  });
}

export function useReferringDomains(projectId) {
  return useQuery({
    queryKey: projectKeys.domains(projectId),
    queryFn: async () => {
      const { data, error } = await projectsService.getReferringDomains(projectId);
      if (error) throw new Error(error);
      return data;
    },
    enabled: !!projectId,
  });
}
