import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { connectorsService } from '@/services/connectors.service';
import { useAuth } from '@/contexts/AuthContext';

export const connectorKeys = {
  all: ['connectors'],
  list: (projectId) => [...connectorKeys.all, 'list', projectId],
};

export function useConnectors(projectId) {
  const { orgId } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: connectorKeys.list(projectId),
    queryFn: async () => {
      const { data, error } = await connectorsService.getConnectors(projectId);
      if (error) throw new Error(error);
      return data;
    },
    enabled: !!projectId,
  });

  const upsertMutation = useMutation({
    mutationFn: ({ provider, apiKey }) =>
      connectorsService.upsertConnector(orgId, projectId, provider, apiKey),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: connectorKeys.list(projectId) }),
  });

  const deleteMutation = useMutation({
    mutationFn: (connectorId) => connectorsService.deleteConnector(connectorId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: connectorKeys.list(projectId) }),
  });

  return { ...query, upsertMutation, deleteMutation };
}
